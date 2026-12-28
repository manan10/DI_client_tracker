import React from "react";
import {
  Search,
  X,
  FolderPlus,
  FilePlus2,
  ExternalLink,
  Link2,
  Edit3,
  FileText,
  Trash2,
} from "lucide-react";
import { SECTIONS } from "./vaultConstants";

const SECTION_SHORT_LABELS = {
  AMC: "Mutual Funds",
  BANK: "Banking",
  RTA: "Registrars",
};

const MobileFormsVault = ({
  activeSection,
  onSelectSection,
  folders,
  sectionFolders,
  activeFolder,
  formsList,
  currentFolderForms,
  searchQuery,
  onSearchChange,
  onSelectFolder,
  onDeleteFolder,
  onOpenNewFolderModal,
  onOpenUpload,
  onOpenSource,
  onOpenFallback,
  onEditForm,
}) => {
  const getFolderCount = (folderId) =>
    formsList.filter((f) => String(f.folderId) === String(folderId)).length;

  return (
    <div className="lg:hidden px-4 pt-3.5 pb-[calc(7.5rem+env(safe-area-inset-bottom))] space-y-3.5">
      {/* Search Bar */}
      <div className="relative">
        <Search
          size={15}
          strokeWidth={2.2}
          className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
        />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Search form title, code, or tag..."
          className="w-full h-10 pl-9.5 pr-9 rounded-xl bg-[#F6F8FA] dark:bg-[#121620] border border-slate-200/90 dark:border-white/[0.08] text-xs font-medium text-slate-900 dark:text-white placeholder:text-slate-400 outline-none focus:bg-white dark:focus:bg-[#181E2B] focus:border-sky-500 transition-colors"
        />
        {searchQuery && (
          <button
            type="button"
            onClick={() => onSearchChange("")}
            aria-label="Clear search"
            className="absolute right-2.5 top-1/2 -translate-y-1/2 w-6 h-6 rounded-full flex items-center justify-center text-slate-400 active:scale-90 touch-manipulation cursor-pointer"
          >
            <X size={14} />
          </button>
        )}
      </div>

      {/* Section Segmented Pills (AMC / BANK / RTA) */}
      <div className="grid grid-cols-3 gap-1 p-1 rounded-xl bg-slate-100 dark:bg-[#121620] border border-slate-200/80 dark:border-white/[0.08] select-none">
        {SECTIONS.map((sec) => {
          const active = activeSection === sec.id;
          const count = folders.filter((f) => f.section === sec.id).length;
          return (
            <button
              key={sec.id}
              type="button"
              onClick={() => onSelectSection(sec.id)}
              className={`py-2 px-2 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition-all touch-manipulation active:scale-95 cursor-pointer ${
                active
                  ? "bg-white dark:bg-[#1B2230] text-slate-900 dark:text-white shadow-2xs"
                  : "text-slate-500 dark:text-slate-400"
              }`}
            >
              <span className="truncate">
                {SECTION_SHORT_LABELS[sec.id] || sec.name || sec.id}
              </span>
              <span className="text-[10px] tabular-nums text-slate-400">
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Horizontal Folder Chips + Add Folder */}
      <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar select-none">
        {sectionFolders.map((folder) => {
          const active = String(activeFolder?.id) === String(folder.id);
          return (
            <button
              key={folder.id}
              type="button"
              onClick={() => onSelectFolder(folder.id)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[11px] font-semibold whitespace-nowrap shrink-0 transition-all touch-manipulation active:scale-95 cursor-pointer ${
                active
                  ? "bg-slate-900 dark:bg-white text-white dark:text-slate-950 shadow-2xs"
                  : "bg-[#F6F8FA] dark:bg-[#121620] text-slate-600 dark:text-slate-300 border border-slate-200/80 dark:border-white/[0.08]"
              }`}
            >
              <span>{folder.name}</span>
              <span
                className={`tabular-nums text-[10px] ${
                  active
                    ? "text-slate-300 dark:text-slate-600"
                    : "text-slate-400"
                }`}
              >
                {getFolderCount(folder.id)}
              </span>
            </button>
          );
        })}

        <button
          type="button"
          onClick={onOpenNewFolderModal}
          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full border border-dashed border-slate-300 dark:border-white/20 text-[11px] font-semibold text-sky-700 dark:text-sky-400 whitespace-nowrap shrink-0 active:scale-95 touch-manipulation cursor-pointer"
        >
          <FolderPlus size={12} />
          <span>New Folder</span>
        </button>
      </div>

      {/* Active Folder Header */}
      {activeFolder && (
        <div className="flex items-center justify-between px-0.5 select-none">
          <span className="text-xs font-bold text-slate-700 dark:text-slate-200">
            {activeFolder.name} · {currentFolderForms.length}{" "}
            {currentFolderForms.length === 1 ? "form" : "forms"}
          </span>
          <button
            type="button"
            onClick={() => onDeleteFolder(activeFolder)}
            aria-label={`Delete folder ${activeFolder.name}`}
            className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-400 hover:text-rose-600 active:scale-95 touch-manipulation cursor-pointer"
          >
            <Trash2 size={12} />
            <span>Delete Folder</span>
          </button>
        </div>
      )}

      {/* Forms List */}
      {sectionFolders.length === 0 ? (
        <div className="py-14 px-4 text-center bg-[#F6F8FA] dark:bg-[#121620] border border-slate-200/80 dark:border-white/[0.08] rounded-xl flex flex-col items-center">
          <FolderPlus
            size={26}
            strokeWidth={1.6}
            className="text-slate-400 mb-2.5"
          />
          <p className="text-xs font-semibold text-slate-700 dark:text-slate-200">
            No folders in {activeSection}
          </p>
          <button
            type="button"
            onClick={onOpenNewFolderModal}
            className="mt-3 px-4 py-2 rounded-xl bg-sky-600 text-white text-xs font-semibold active:scale-95 touch-manipulation cursor-pointer"
          >
            Create First Folder
          </button>
        </div>
      ) : currentFolderForms.length === 0 ? (
        <div className="py-12 px-4 text-center bg-[#F6F8FA] dark:bg-[#121620] border border-slate-200/80 dark:border-white/[0.08] rounded-xl flex flex-col items-center">
          <FileText
            size={24}
            strokeWidth={1.6}
            className="text-slate-400 mb-2"
          />
          <p className="text-xs font-semibold text-slate-700 dark:text-slate-200">
            No forms in this folder
          </p>
          <p className="text-[11px] text-slate-400 mt-1">
            Tap + below to index a form URL.
          </p>
        </div>
      ) : (
        <div className="bg-white dark:bg-[#121620] border border-slate-200/85 dark:border-white/[0.08] rounded-xl px-3.5 divide-y divide-slate-100 dark:divide-white/[0.06] shadow-2xs">
          {currentFolderForms.map((form) => (
            <div key={form.id} className="py-3.5 space-y-2.5">
              <div
                onClick={() => onOpenSource(form)}
                className="flex items-start justify-between gap-2.5 cursor-pointer touch-manipulation active:opacity-75"
              >
                <div className="min-w-0 flex-1">
                  <span className="text-[13px] font-semibold text-slate-900 dark:text-white block">
                    {form.title}
                  </span>
                  <div className="flex items-center gap-1.5 flex-wrap mt-1">
                    {form.code && (
                      <span className="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-white/[0.06] text-[10px] font-semibold text-slate-600 dark:text-slate-300 tabular-nums">
                        {form.code}
                      </span>
                    )}
                    {form.updatedAt && (
                      <span className="text-[10px] text-slate-400 tabular-nums">
                        Updated {form.updatedAt}
                      </span>
                    )}
                  </div>
                </div>
                <ExternalLink
                  size={15}
                  className="text-sky-600 dark:text-sky-400 shrink-0 mt-0.5"
                />
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => onOpenSource(form)}
                  className="flex-1 py-2 px-3 rounded-lg bg-sky-50 dark:bg-sky-500/15 border border-sky-200/80 dark:border-sky-500/30 text-sky-700 dark:text-sky-300 text-[11px] font-semibold flex items-center justify-center gap-1.5 active:scale-[0.98] touch-manipulation cursor-pointer"
                >
                  <ExternalLink size={12} />
                  <span>Open PDF</span>
                </button>

                {form.fallbackUrl && (
                  <button
                    type="button"
                    onClick={() => onOpenFallback(form)}
                    className="py-2 px-3 rounded-lg bg-[#F6F8FA] dark:bg-white/[0.06] border border-slate-200/80 dark:border-white/[0.08] text-slate-700 dark:text-slate-200 text-[11px] font-semibold flex items-center justify-center gap-1 active:scale-95 touch-manipulation cursor-pointer"
                  >
                    <Link2 size={12} />
                    <span>Mirror</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => onEditForm(form)}
                  aria-label={`Edit ${form.title}`}
                  className="w-9 h-8 rounded-lg bg-[#F6F8FA] dark:bg-white/[0.06] border border-slate-200/80 dark:border-white/[0.08] text-slate-500 dark:text-slate-300 flex items-center justify-center active:scale-95 touch-manipulation cursor-pointer"
                >
                  <Edit3 size={13} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Bottom-Right Add Form FAB */}
      <button
        type="button"
        onClick={onOpenUpload}
        aria-label="Add new form"
        className="fixed bottom-[calc(4.75rem+env(safe-area-inset-bottom))] right-4 z-40 w-13 h-13 rounded-full bg-sky-600 hover:bg-sky-700 dark:bg-sky-500 text-white dark:text-slate-950 ring-2 ring-white/90 dark:ring-[#0D1017]/90 shadow-[0_8px_22px_rgba(2,132,199,0.38)] flex items-center justify-center active:scale-90 transition-transform touch-manipulation cursor-pointer"
      >
        <FilePlus2 size={20} strokeWidth={2.3} />
      </button>
    </div>
  );
};

export default MobileFormsVault;
