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
      className="fixed inset-0 z-[100] flex items-end sm:items-stretch sm:justify-end bg-[#1F1510]/60 backdrop-blur-xs select-none animate-in fade-in duration-200"
      style={{
        '--font-sans': "'Cormorant Garamond', Georgia, serif",
        '--font-mono': "'Fira Code', monospace",
        fontFamily: "'Cormorant Garamond', Georgia, serif"
      }}
      onClick={handleClose}
    >
      <style>{`
        @keyframes drawerSlideRight {
          0% { opacity: 0; transform: translateX(28px); }
          100% { opacity: 1; transform: translateX(0); }
        }
        @keyframes drawerRiseUp {
          0% { opacity: 0; transform: translateY(28px); }
          100% { opacity: 1; transform: translateY(0); }
        }
        @keyframes folioSection {
          0% { opacity: 0; transform: translateY(8px); }
          100% { opacity: 1; transform: translateY(0); }
        }
      `}</style>
      <div
        className="w-full sm:w-[480px] md:w-[520px] bg-[#FCF8EE] border-t sm:border-t-0 sm:border-l border-[#2A1F18]/20 shadow-[0_-12px_40px_rgba(42,31,24,0.25)] sm:shadow-[-16px_0_48px_rgba(42,31,24,0.25)] flex flex-col max-h-[90dvh] sm:max-h-screen rounded-t-2xl sm:rounded-none text-[#2A1F18] overflow-hidden relative animate-[drawerRiseUp_260ms_cubic-bezier(0.22,1,0.36,1)_both] sm:animate-[drawerSlideRight_280ms_cubic-bezier(0.22,1,0.36,1)_both]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* OXBLOOD HEADER */}
        <div className="shrink-0 bg-[#7C2D36] text-[#FAF6EC] relative z-20">
          <div className="w-full flex sm:hidden items-center justify-center pt-2 pb-0.5">
            <div className="w-10 h-1 bg-white/35 rounded-full" />
          </div>

          <div className="px-4 sm:px-6 pt-2.5 sm:pt-3.5 pb-3.5 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-9 h-9 rounded-lg bg-white/15 border border-white/25 flex items-center justify-center text-[#FAF6EC] shrink-0">
                <FileSpreadsheet size={17} strokeWidth={2.2} />
              </div>

              <div className="flex flex-col text-left min-w-0">
                <h2 className="text-xl sm:text-2xl font-bold leading-tight truncate">
                  Excel Bulk Import
                </h2>
                <p
                  style={{ fontFamily: "'Fira Code', monospace" }}
                  className="text-[10px] text-[#EBDCD0] truncate"
                >
                  Upload Reading Tracker (.xlsx / .xls)
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleClose}
              className="w-8 h-8 rounded-lg bg-white/10 hover:bg-white/20 text-[#FAF6EC] border border-white/25 active:scale-95 transition-all flex items-center justify-center cursor-pointer shrink-0"
            >
              <X size={15} strokeWidth={2.4} />
            </button>
          </div>
        </div>

        {/* BODY */}
        <div className="flex-1 overflow-y-auto no-scrollbar p-4 sm:p-6 space-y-4 text-left">
          <div
            style={{
              fontFamily: "'Fira Code', monospace",
              animation: 'folioSection 300ms cubic-bezier(0.22,1,0.36,1) 40ms both'
            }}
            className="p-3.5 rounded-xl bg-[#F5EFE2] border border-[#D8CBB6] text-xs space-y-1.5"
          >
            <span className="text-[10px] font-bold uppercase tracking-wider text-[#7C2D36] block">
              Supported Spreadsheet Columns
            </span>
            <p className="text-[11px] text-[#5C493C] leading-relaxed">
              Reads the <strong className="text-[#2A1F18]">Reading Tracker</strong> tab automatically:
              Book Title, Author, Genre, Series, Difficulty (1-10), Difficulty Tier, Goodreads Rating (out of 5), Popularity Tier, Status, Personal Rating (1-5), Notes.
            </p>
          </div>

          {/* File Drop Box */}
          <div
            onClick={() => fileInputRef.current?.click()}
            style={{ animation: 'folioSection 300ms cubic-bezier(0.22,1,0.36,1) 90ms both' }}
            className="flex flex-col items-center justify-center p-7 sm:p-8 rounded-xl border-2 border-dashed border-[#D8CBB6] hover:border-[#7C2D36] bg-[#FFFEFA] transition-all cursor-pointer text-center group"
          >
            <input
              ref={fileInputRef}
              type="file"
              accept=".xlsx,.xls"
              onChange={handleFileSelect}
              className="hidden"
            />
            <UploadCloud
              size={30}
              className="text-[#7C2D36] group-hover:-translate-y-0.5 transition-all mb-2.5"
            />
            {selectedFile ? (
              <div style={{ fontFamily: "'Fira Code', monospace" }}>
                <p className="text-xs font-bold text-[#2A1F18] break-all">
                  {selectedFile.name}
                </p>
                <p className="text-[11px] text-[#6B5A4C] mt-1">
                  {(selectedFile.size / 1024).toFixed(1)} KB • Click to swap file
                </p>
              </div>
            ) : (
              <div style={{ fontFamily: "'Fira Code', monospace" }}>
                <p className="text-xs font-bold uppercase text-[#2A1F18]">
                  Select Excel Spreadsheet
                </p>
                <p className="text-[11px] text-[#6B5A4C] mt-1">
                  .xlsx or .xls up to 10 MB
                </p>
              </div>
            )}
          </div>

          {/* Result Summary Card */}
          {summary && (
            <div
              style={{
                fontFamily: "'Fira Code', monospace",
                animation: 'folioSection 300ms cubic-bezier(0.22,1,0.36,1) both'
              }}
              className="p-4 rounded-xl bg-[#7C2D36]/10 border border-[#7C2D36]/30 space-y-2 text-xs"
            >
              <div className="flex items-center gap-2 text-[#7C2D36] font-bold uppercase">
                <CheckCircle2 size={15} />
                <span>Import Complete</span>
              </div>
              <div className="grid grid-cols-2 gap-2 pt-1 text-[11px] text-[#5C493C]">
                <div>
                  Rows Read: <strong className="text-[#2A1F18]">{summary.totalRowsProcessed}</strong>
                </div>
                <div>
                  Added to Shelf: <strong className="text-[#7C2D36]">{summary.addedToYourShelf}</strong>
                </div>
                <div>
                  Updated Shelf: <strong className="text-[#2A1F18]">{summary.updatedOnYourShelf}</strong>
                </div>
                <div>
                  New Catalog Books: <strong className="text-[#2A1F18]">{summary.newCatalogBooksCreated}</strong>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* FOOTER */}
        <div className="px-4 sm:px-6 py-3.5 sm:py-4 border-t border-[#DFD2BC] bg-[#F5EFE2] flex items-center justify-between gap-3 shrink-0 pb-[calc(0.875rem+env(safe-area-inset-bottom,0px))] sm:pb-4">
          <button
            type="button"
            onClick={handleClose}
            style={{ fontFamily: "'Fira Code', monospace" }}
            className="px-4 py-2 rounded-lg text-xs font-bold text-[#6B5A4C] hover:text-[#2A1F18] transition-colors cursor-pointer"
          >
            {summary ? 'Done' : 'Cancel'}
          </button>

          {!summary && (
            <button
              type="button"
              onClick={handleUpload}
              disabled={loading || !selectedFile}
              style={{ fontFamily: "'Fira Code', monospace" }}
              className="flex items-center gap-2 px-5 sm:px-6 py-2.5 rounded-lg bg-[#7C2D36] hover:bg-[#63222A] text-[#FAF6EC] text-xs font-bold uppercase tracking-wider active:scale-95 transition-all disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer shadow-sm"
            >
              {loading ? (
                <>
                  <Loader2 size={14} className="animate-spin" />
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