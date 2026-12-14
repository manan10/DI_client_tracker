import React, { useState, useRef } from 'react';
import {
  X,
  UploadCloud,
  FileSpreadsheet,
  CheckCircle2,
  Loader2,
  Check
} from 'lucide-react';
import { toast } from 'sonner';
import { useApi } from '../../../shared/hooks/useApi';

const BulkImportBooksModal = ({ isOpen, onClose, onImportComplete }) => {
  const { request, loading } = useApi();

  const [selectedFile, setSelectedFile] = useState(null);
  const [summary, setSummary] = useState(null);
  const fileInputRef = useRef(null);

  if (!isOpen) return null;

  const handleFileSelect = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setSelectedFile(file);
    setSummary(null);
  };

  const handleUpload = async () => {
    if (!selectedFile) {
      toast.error('Please pick an .xlsx or .xls file first');
      return;
    }

    try {
      const formData = new FormData();
      formData.append('file', selectedFile);

      const res = await request('/books/import-excel', 'POST', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });

      if (res?.success) {
        setSummary(res.summary);
        toast.success(res.message || 'Excel books imported');
        if (typeof onImportComplete === 'function') onImportComplete();
      } else {
        toast.error(res?.message || 'Excel import failed');
      }
    } catch (err) {
      console.error('Excel import error:', err);
      toast.error(err.message || 'Error uploading Excel file');
    }
  };

  const handleClose = () => {
    setSelectedFile(null);
    setSummary(null);
    if (typeof onClose === 'function') onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-stretch sm:justify-end bg-slate-900/60 dark:bg-black/80 backdrop-blur-sm select-none font-sans"
      style={{
        '--font-sans': "'Space Grotesk', sans-serif",
        '--font-mono': "'Space Mono', monospace",
        fontFamily: "'Space Grotesk', sans-serif"
      }}
      onClick={handleClose}
    >
      <div
        className="w-full sm:w-[480px] md:w-[520px] bg-white dark:bg-[#161B22] border-t-2 sm:border-t-0 sm:border-l-2 border-slate-300 dark:border-[#2C3545] shadow-[0_15px_45px_rgba(0,0,0,0.25)] dark:shadow-[0_20px_60px_rgba(0,0,0,0.85)] flex flex-col max-h-[94dvh] sm:max-h-screen rounded-t-xs sm:rounded-none text-slate-800 dark:text-stone-200 overflow-hidden relative"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="absolute top-0 inset-x-0 h-[2px] bg-gradient-to-r from-transparent via-pink-500 to-transparent pointer-events-none z-30" />

        {/* HEADER */}
        <div className="shrink-0 border-b-2 border-slate-200/90 dark:border-[#262E3B] bg-slate-50 dark:bg-[#12171F] relative z-20">
          <div className="w-full flex sm:hidden items-center justify-center pt-2 pb-1">
            <div className="w-12 h-1.5 bg-slate-400 dark:bg-stone-600 rounded-full" />
          </div>

          <div className="px-5 sm:px-6 pt-3 pb-3.5 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xs bg-pink-500/15 border border-pink-500/30 flex items-center justify-center text-pink-600 dark:text-pink-400">
                <FileSpreadsheet size={18} strokeWidth={2.4} />
              </div>

              <div className="flex flex-col text-left">
                <h2
                  className="text-sm sm:text-base font-normal uppercase tracking-[0.02em] text-slate-900 dark:text-white leading-none"
                  style={{ fontFamily: "'Bungee', sans-serif" }}
                >
                  Excel Bulk Import
                </h2>
                <p className="text-[11px] font-mono text-slate-500 dark:text-stone-400 mt-1 font-medium">
                  Upload Reading Tracker (.xlsx / .xls)
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleClose}
              className="w-8 h-8 rounded-full bg-white/80 dark:bg-[#161B22] text-slate-500 dark:text-stone-400 hover:text-slate-900 dark:hover:text-white border border-slate-300 dark:border-[#2C3545] active:scale-95 transition-all flex items-center justify-center cursor-pointer font-mono"
            >
              <X size={15} strokeWidth={2.4} />
            </button>
          </div>
        </div>

        {/* BODY */}
        <div className="flex-1 overflow-y-auto no-scrollbar p-5 sm:p-6 space-y-4 text-left">
          <div className="p-3.5 rounded-xs bg-white dark:bg-[#12171F] border-2 border-slate-300 dark:border-[#2C3545] text-xs font-mono space-y-1.5">
            <span className="text-[10px] font-bold uppercase tracking-wider text-pink-600 dark:text-pink-400 block">
              Supported Spreadsheet Columns
            </span>
            <p className="text-[11px] text-slate-600 dark:text-stone-300 leading-relaxed">
              Reads the <strong className="text-slate-900 dark:text-white">Reading Tracker</strong> tab automatically:
              Book Title, Author, Genre, Series, Difficulty (1-10), Difficulty Tier, Goodreads Rating (out of 5), Popularity Tier, Status, Personal Rating (1-5), Notes.
            </p>
          </div>

          {/* File Drop Box */}
          <div
            onClick={() => fileInputRef.current?.click()}
            className="flex flex-col items-center justify-center p-8 rounded-xs border-2 border-dashed border-slate-300 dark:border-[#2C3545] hover:border-pink-500 dark:hover:border-pink-400 bg-white dark:bg-[#12171F] transition-all cursor-pointer text-center"
          >
            <input
              ref={fileInputRef}
              type="file"
              accept=".xlsx,.xls"
              onChange={handleFileSelect}
              className="hidden"
            />
            <UploadCloud size={30} className="text-pink-500 dark:text-pink-400 mb-2" />
            {selectedFile ? (
              <div>
                <p className="text-xs font-mono font-bold text-slate-900 dark:text-white">
                  {selectedFile.name}
                </p>
                <p className="text-[11px] font-mono text-slate-500 dark:text-stone-400 mt-1">
                  {(selectedFile.size / 1024).toFixed(1)} KB • Click to swap file
                </p>
              </div>
            ) : (
              <div>
                <p className="text-xs font-mono font-bold uppercase text-slate-800 dark:text-stone-200">
                  Select Excel Spreadsheet
                </p>
                <p className="text-[11px] font-mono text-slate-500 dark:text-stone-400 mt-1">
                  .xlsx or .xls up to 10 MB
                </p>
              </div>
            )}
          </div>

          {/* Result Summary Card */}
          {summary && (
            <div className="p-4 rounded-xs bg-emerald-500/10 border-2 border-emerald-500/40 space-y-2 text-xs font-mono">
              <div className="flex items-center gap-2 text-emerald-700 dark:text-emerald-400 font-bold uppercase">
                <CheckCircle2 size={15} />
                <span>Import Complete</span>
              </div>
              <div className="grid grid-cols-2 gap-2 pt-1 text-[11px] text-slate-700 dark:text-stone-300">
                <div>
                  Rows Read: <strong>{summary.totalRowsProcessed}</strong>
                </div>
                <div>
                  Added to Shelf: <strong className="text-emerald-600 dark:text-emerald-400">{summary.addedToYourShelf}</strong>
                </div>
                <div>
                  Updated Shelf: <strong>{summary.updatedOnYourShelf}</strong>
                </div>
                <div>
                  New Catalog Books: <strong>{summary.newCatalogBooksCreated}</strong>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* FOOTER */}
        <div className="px-5 sm:px-6 py-3.5 sm:py-4 border-t-2 border-slate-200/90 dark:border-[#262E3B] bg-slate-50 dark:bg-[#12171F] flex items-center justify-between gap-3 shrink-0 pb-[calc(0.875rem+env(safe-area-inset-bottom,0px))] sm:pb-4">
          <button
            type="button"
            onClick={handleClose}
            className="px-4 py-2 rounded-xs text-xs font-mono font-bold text-slate-600 dark:text-stone-400 hover:text-slate-900 dark:hover:text-white transition-colors cursor-pointer"
          >
            {summary ? 'Done' : 'Cancel'}
          </button>

          {!summary && (
            <button
              type="button"
              onClick={handleUpload}
              disabled={loading || !selectedFile}
              className="flex items-center gap-2 px-5 sm:px-6 py-2.5 rounded-xs bg-pink-500 hover:bg-pink-600 text-white text-xs font-mono font-bold uppercase tracking-wider border border-pink-600 border-b-[3px] border-b-pink-700 active:border-b active:translate-y-[2px] transition-all disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer shadow-[0_4px_12px_rgba(236,72,153,0.3)]"
            >
              {loading ? (
                <>
                  <Loader2 size={14} className="animate-spin text-white" />
                  <span>Importing...</span>
                </>
              ) : (
                <>
                  <Check size={15} strokeWidth={3} />
                  <span>Import Books</span>
                </>
              )}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default BulkImportBooksModal;