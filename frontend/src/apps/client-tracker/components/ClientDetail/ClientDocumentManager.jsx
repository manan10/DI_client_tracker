import React, { useState, useMemo } from "react";
import {
  FileText,
  UploadCloud,
  ArrowLeft,
  Trash2,
  ExternalLink,
  Loader2,
  Download,
  Search,
  Plus,
  Calendar,
  ShieldAlert,
} from "lucide-react";
import { ref, deleteObject } from "firebase/storage";
import { storage } from "../../../../shared/firebase/firebase";
import { useApi } from '../../../../shared/hooks/useApi';
import DocumentUploadForm from "./DocumentUploadForm";
import JSZip from "jszip";
import { saveAs } from "file-saver";

const ClientDocumentManager = ({ client, onRefresh }) => {
  // Views: 'list' | 'upload' | 'preview'
  const [view, setView] = useState("list");
  const [selectedDoc, setSelectedDoc] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isZipping, setIsZipping] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const { request } = useApi();

  const handleUploadSuccess = () => {
    setView("list");
    if (onRefresh) onRefresh();
  };

  const handleViewDoc = (doc) => {
    setSelectedDoc(doc);
    setView("preview");
  };

  const handleBackToList = () => {
    setSelectedDoc(null);
    setView("list");
  };

  const filteredDocuments = useMemo(() => {
    const docs = client?.documents || [];
    if (!searchQuery) return docs;

    return docs.filter(
      (doc) =>
        doc.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        doc.docType.toLowerCase().includes(searchQuery.toLowerCase()),
    );
  }, [client?.documents, searchQuery]);

  const handleDownloadAll = async () => {
    const docs = client?.documents || [];
    if (docs.length === 0) return;

    setIsZipping(true);
    const zip = new JSZip();
    const folderName = `${client.name.replace(/\s+/g, "_")}_Vault`;
    const folder = zip.folder(folderName);

    try {
      const downloadPromises = docs.map(async (doc) => {
        const response = await fetch(doc.downloadUrl);
        const blob = await response.blob();
        const cleanName = doc.name.split("_").pop();
        folder.file(`${doc.docType}_${cleanName}`, blob);
      });

      await Promise.all(downloadPromises);
      const content = await zip.generateAsync({ type: "blob" });
      saveAs(content, `${folderName}.zip`);
    } catch (err) {
      console.error("Zipping Error:", err);
      alert("Failed to bundle documents. Check CORS settings.");
    } finally {
      setIsZipping(false);
    }
  };

  const handleDeleteDoc = async (doc) => {
    if (!doc || !client) return;
    const confirmDelete = window.confirm(
      `Permanently delete "${doc.name}"? This cannot be undone.`,
    );
    if (!confirmDelete) return;

    setIsDeleting(true);
    try {
      try {
        const storageRef = ref(storage, doc.storagePath);
        await deleteObject(storageRef);
      } catch (fErr) {
        if (fErr.code !== "storage/object-not-found") throw fErr;
      }

      await request(
        `/clients/${client._id}/documents/${doc._id}`,
        "DELETE",
        {},
      );
      await request(
        `/vault/item?storagePath=${encodeURIComponent(doc.storagePath)}`,
        "DELETE",
      );

      handleBackToList();
      if (onRefresh) onRefresh();
    } catch (err) {
      console.error("Deletion failed:", err);
      alert("Error removing document from vault.");
    } finally {
      setIsDeleting(false);
    }
  };

  // ==========================================
  // VIEW: UPLOAD
  // ==========================================
  if (view === "upload") {
    return (
      <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
        <button
          onClick={handleBackToList}
          className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest text-slate-500 dark:text-zinc-400 hover:text-sky-600 dark:hover:text-sky-400 transition-colors mb-6 cursor-pointer"
        >
          <ArrowLeft size={14} /> Back to Vault
        </button>
        <div className="bg-white dark:bg-gradient-to-b dark:from-[#1A1A1F] dark:to-[#121215] rounded-lg p-6 sm:p-10 shadow-sm border border-slate-200 dark:border-white/[0.11] dark:shadow-[inset_0_1px_0_0_rgba(255,255,255,0.09),0_10px_28px_-10px_rgba(0,0,0,0.9)]">
          <DocumentUploadForm
            client={client}
            onUploadSuccess={handleUploadSuccess}
            onCancel={handleBackToList}
          />
        </div>
      </div>
    );
  }

  // ==========================================
  // VIEW: PREVIEW
  // ==========================================
  if (view === "preview" && selectedDoc) {
    return (
      <div className="animate-in fade-in slide-in-from-bottom-4 duration-500 flex flex-col h-[75vh] min-h-150">
        {/* Preview Header Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div className="flex items-center gap-4">
            <button
              onClick={handleBackToList}
              className="p-2.5 bg-white dark:bg-[#16161A] text-slate-500 dark:text-zinc-300 hover:text-sky-600 dark:hover:text-zinc-100 rounded-lg transition-all shadow-sm dark:shadow-[inset_0_1px_0_0_rgba(255,255,255,0.06)] border border-slate-200 dark:border-white/[0.09] dark:hover:bg-[#1D1D23] dark:hover:border-white/[0.18] cursor-pointer"
            >
              <ArrowLeft size={18} />
            </button>
            <div>
              <h3 className="sora-font text-sm font-bold text-slate-900 dark:text-zinc-100 uppercase tracking-tight">
                {selectedDoc.name}
              </h3>
              <div className="flex items-center gap-3 mt-1 text-[10px] font-semibold text-slate-500 dark:text-zinc-400 uppercase tracking-widest">
                <span className="text-sky-600 dark:text-sky-400">
                  {selectedDoc.docType}
                </span>
                <span>•</span>
                <span className="flex items-center gap-1 font-mono">
                  <Calendar size={10} />{" "}
                  {new Date(selectedDoc.uploadedAt).toLocaleDateString()}
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <a
              href={selectedDoc.downloadUrl}
              target="_blank"
              rel="noreferrer"
              className="flex items-center gap-2 px-4 py-2.5 bg-white dark:bg-[#16161A] text-slate-600 dark:text-zinc-300 hover:text-sky-600 dark:hover:text-zinc-100 rounded-lg transition-all shadow-sm dark:shadow-[inset_0_1px_0_0_rgba(255,255,255,0.06)] border border-slate-200 dark:border-white/[0.09] dark:hover:bg-[#1D1D23] dark:hover:border-white/[0.18] text-[10px] font-bold uppercase tracking-widest"
            >
              <ExternalLink size={14} /> Open Native
            </a>
            <button
              onClick={() => handleDeleteDoc(selectedDoc)}
              disabled={isDeleting}
              className="flex items-center gap-2 px-4 py-2.5 bg-rose-50 dark:bg-rose-500/10 text-rose-600 dark:text-rose-400 hover:bg-rose-100 dark:hover:bg-rose-500/20 rounded-lg transition-all border border-rose-200/80 dark:border-rose-500/20 text-[10px] font-bold uppercase tracking-widest disabled:opacity-50 cursor-pointer"
            >
              {isDeleting ? (
                <Loader2 size={14} className="animate-spin" />
              ) : (
                <Trash2 size={14} />
              )}
              Delete
            </button>
          </div>
        </div>

        {/* Iframe Container */}
        <div className="flex-1 bg-white dark:bg-[#09090B] rounded-lg shadow-sm border border-slate-200 dark:border-white/[0.08] overflow-hidden relative">
          <iframe
            src={selectedDoc.downloadUrl}
            className="w-full h-full border-none absolute inset-0 bg-slate-50 dark:bg-[#09090B]"
            title="Preview"
          />
        </div>
      </div>
    );
  }

  // ==========================================
  // VIEW: LIST (DEFAULT)
  // ==========================================
  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      {/* Action Bar */}
      <div className="flex flex-col sm:flex-row gap-4 justify-between items-center bg-white dark:bg-[#16161A] p-2 pl-2 sm:pl-6 rounded-lg shadow-sm border border-slate-200 dark:border-white/[0.08] transition-colors duration-300">
        {/* Search */}
        <div className="relative w-full sm:w-72 shrink-0">
          <Search
            className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 dark:text-zinc-500"
            size={14}
          />
          <input
            type="text"
            placeholder="Search documents..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-transparent border-none pl-10 pr-4 py-3 text-[12px] font-semibold text-slate-900 dark:text-zinc-100 focus:ring-0 outline-none placeholder:text-slate-400 dark:placeholder:text-zinc-500"
          />
        </div>

        {/* Buttons */}
        <div className="flex items-center gap-3 w-full sm:w-auto pr-2 pb-2 sm:pb-0 sm:pr-0">
          {client?.documents?.length > 0 && (
            <button
              onClick={handleDownloadAll}
              disabled={isZipping}
              className="flex-1 sm:flex-none flex items-center justify-center gap-2 px-5 py-3 bg-slate-100 dark:bg-[#16161A] border border-slate-200 dark:border-white/[0.09] text-slate-600 dark:text-zinc-300 dark:shadow-[inset_0_1px_0_0_rgba(255,255,255,0.06)] dark:hover:bg-[#1D1D23] dark:hover:border-white/[0.18] hover:text-sky-600 dark:hover:text-zinc-100 rounded-lg text-[10px] font-bold uppercase tracking-widest transition-all cursor-pointer"
            >
              {isZipping ? (
                <Loader2 size={14} className="animate-spin" />
              ) : (
                <Download size={14} />
              )}
              <span className="hidden sm:inline">Export All</span>
            </button>
          )}
          <button
            onClick={() => setView("upload")}
            className="flex-1 sm:flex-none flex items-center justify-center gap-2 bg-sky-600 hover:bg-sky-500 text-white px-6 py-3 rounded-lg text-[10px] font-bold uppercase tracking-widest transition-all shadow-md active:scale-95 cursor-pointer"
          >
            <Plus size={14} /> Add Document
          </button>
        </div>
      </div>

      {/* Grid of Documents */}
      {filteredDocuments.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {filteredDocuments.map((doc) => (
            <div
              key={doc._id}
              onClick={() => handleViewDoc(doc)}
              className="group bg-white dark:bg-gradient-to-b dark:from-[#1A1A1F] dark:to-[#121215] p-5 rounded-lg shadow-sm border border-slate-200 dark:border-white/[0.11] dark:shadow-[inset_0_1px_0_0_rgba(255,255,255,0.09),0_10px_28px_-10px_rgba(0,0,0,0.9)] hover:border-sky-500 dark:hover:from-[#1F1F26] dark:hover:to-[#151519] dark:hover:border-white/[0.22] hover:shadow-md cursor-pointer transition-all duration-300 flex flex-col"
            >
              <div className="flex items-start justify-between mb-4">
                <div className="p-3 bg-slate-50 dark:bg-white/[0.04] dark:border dark:border-white/[0.08] rounded-md text-slate-400 dark:text-zinc-300 group-hover:bg-sky-50 dark:group-hover:bg-white/[0.08] group-hover:text-sky-600 dark:group-hover:text-zinc-100 transition-colors">
                  <FileText size={24} strokeWidth={1.5} />
                </div>
                <span className="px-2.5 py-1 bg-slate-100 dark:bg-white/[0.04] border border-slate-200/80 dark:border-white/[0.08] text-slate-500 dark:text-zinc-400 text-[9px] font-bold uppercase tracking-widest rounded-md">
                  {doc.docType}
                </span>
              </div>

              <div className="mt-auto">
                <h4 className="text-sm font-bold text-slate-900 dark:text-zinc-100 uppercase tracking-tight mb-1 truncate group-hover:text-sky-600 dark:group-hover:text-sky-400 transition-colors">
                  {doc.name}
                </h4>
                <div className="flex items-center gap-2 text-[10px] font-mono font-semibold text-slate-400 dark:text-zinc-400 uppercase tracking-widest">
                  <Calendar size={12} />
                  {new Date(doc.uploadedAt).toLocaleDateString("en-IN", {
                    day: "2-digit",
                    month: "short",
                    year: "numeric",
                  })}
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="bg-white dark:bg-white/[0.025] rounded-lg border border-slate-200 dark:border-white/[0.08] border-dashed p-12 text-center flex flex-col items-center justify-center min-h-100">
          <div className="w-20 h-20 bg-slate-50 dark:bg-white/[0.04] dark:border dark:border-white/[0.08] rounded-full flex items-center justify-center mb-6">
            {searchQuery ? (
              <ShieldAlert
                size={32}
                className="text-slate-400 dark:text-zinc-400"
              />
            ) : (
              <UploadCloud
                size={32}
                className="text-slate-400 dark:text-zinc-400"
              />
            )}
          </div>
          <h3 className="sora-font text-sm font-bold text-slate-900 dark:text-zinc-100 uppercase tracking-widest mb-2">
            {searchQuery ? "No Matches Found" : "Vault is Empty"}
          </h3>
          <p className="text-xs font-medium text-slate-500 dark:text-zinc-400 max-w-sm mx-auto mb-8">
            {searchQuery
              ? `No documents match the term "${searchQuery}". Try adjusting your filters.`
              : "Upload KYC, mandates, or portfolio reports to securely store them in the client vault."}
          </p>
          {!searchQuery && (
            <button
              onClick={() => setView("upload")}
              className="px-6 py-3 border-2 border-sky-500 text-sky-600 dark:text-sky-400 rounded-lg text-[10px] font-bold uppercase tracking-widest hover:bg-sky-500 hover:text-white transition-all shadow-sm active:scale-95 flex items-center gap-2 cursor-pointer"
            >
              <Plus size={14} /> Upload First Document
            </button>
          )}
        </div>
      )}
    </div>
  );
};

export default ClientDocumentManager;
