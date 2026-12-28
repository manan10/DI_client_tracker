import React from "react";
import { X } from "lucide-react";
import { useVisualViewportModal } from "../../../../../shared/hooks/useVisualViewportModal";

const AddFolderModal = ({
  isOpen,
  onClose,
  activeSection,
  newFolderName,
  setNewFolderName,
  onSubmit,
}) => {
  const { containerStyle, sheetStyle } = useVisualViewportModal(isOpen);

  if (!isOpen) return null;

  return (
    <div
      style={containerStyle}
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-slate-900/50 dark:bg-black/75 backdrop-blur-xs animate-in fade-in duration-150"
      style-font="Plus Jakarta Sans"
    >
      <div
        className="fixed inset-0"
        onClick={onClose}
      />
      <div
        style={{
          ...sheetStyle,
          fontFamily: "'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, sans-serif",
        }}
        className="relative z-10 bg-white dark:bg-gradient-to-b dark:from-[#1A1A1F] dark:to-[#121215] border-t sm:border border-slate-200 dark:border-white/[0.11] rounded-t-2xl sm:rounded-lg max-w-sm w-full px-5 pt-3 pb-[calc(1.5rem+env(safe-area-inset-bottom))] sm:p-6 shadow-2xl dark:shadow-[inset_0_1px_0_0_rgba(255,255,255,0.09),0_10px_28px_-10px_rgba(0,0,0,0.9)] animate-in slide-in-from-bottom sm:zoom-in-95 duration-200"
      >
        <div className="sm:hidden w-10 h-1 bg-slate-300 dark:bg-white/20 rounded-full mx-auto mb-3" />
        <div className="flex items-center justify-between pb-3 mb-4 border-b border-slate-100 dark:border-white/[0.08]">
          <h3 className="text-sm font-bold text-slate-900 dark:text-zinc-100">
            New{" "}
            <span className="font-normal text-sky-600 dark:text-sky-300">
              Folder
            </span>
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 flex items-center justify-center rounded-xl text-slate-400 dark:text-zinc-400 hover:text-slate-700 dark:hover:text-zinc-100 hover:bg-slate-100 dark:hover:bg-white/[0.06] active:scale-95 touch-manipulation cursor-pointer transition-all"
          >
            <X size={16} />
          </button>
        </div>

        <form onSubmit={onSubmit} className="space-y-4 text-left">
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-700 dark:text-zinc-300 block">
              Folder Name *
            </label>
            <input
              autoFocus
              required
              placeholder={
                activeSection === "AMC"
                  ? "e.g. Axis Mutual Fund"
                  : activeSection === "BANK"
                  ? "e.g. Kotak Mahindra Bank"
                  : "e.g. Sundaram BNP"
              }
              value={newFolderName}
              onChange={(e) => setNewFolderName(e.target.value)}
              className="w-full bg-slate-50 dark:bg-[#09090B] border border-slate-200 dark:border-white/[0.12] dark:shadow-[inset_0_2px_6px_rgba(0,0,0,0.65)] rounded-xl sm:rounded-lg px-3.5 py-2.5 text-xs text-slate-900 dark:text-zinc-100 dark:placeholder:text-zinc-500 outline-none focus:border-sky-500 transition-colors"
            />
            <p className="text-[11px] text-slate-500 dark:text-zinc-400 mt-1">
              Folder will be placed under category:{" "}
              <span className="font-semibold text-sky-600 dark:text-sky-300">{activeSection}</span>
            </p>
          </div>

          <div className="pt-2 flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 text-xs font-medium text-slate-500 dark:text-zinc-400 hover:text-slate-800 dark:hover:text-zinc-100 touch-manipulation cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2.5 bg-sky-600 hover:bg-sky-500 text-white text-xs font-semibold rounded-xl sm:rounded-lg active:scale-95 touch-manipulation cursor-pointer transition-all"
            >
              Create Folder
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddFolderModal;