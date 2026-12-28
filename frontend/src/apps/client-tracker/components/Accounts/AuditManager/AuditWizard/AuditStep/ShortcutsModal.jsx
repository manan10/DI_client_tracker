import React from 'react';
import { X } from 'lucide-react';

const ShortcutsModal = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-950/70 dark:bg-black/75 backdrop-blur-xs p-0 sm:p-4 animate-in fade-in duration-150">
      <div className="bg-white dark:bg-gradient-to-b dark:from-[#1A1A1F] dark:to-[#121215] w-full max-w-sm rounded-t-[24px] sm:rounded-lg shadow-2xl dark:shadow-[inset_0_1px_0_0_rgba(255,255,255,0.09),0_10px_28px_-10px_rgba(0,0,0,0.9)] border-t sm:border border-slate-200 dark:border-white/[0.11] p-5 space-y-3">
        <div className="sm:hidden flex justify-center -mt-1 pb-1">
          <div className="w-10 h-1 rounded-full bg-slate-300 dark:bg-zinc-700" />
        </div>
        <div className="flex items-center justify-between border-b border-slate-200 dark:border-white/[0.08] pb-2">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-900 dark:text-zinc-100">Keyboard Hotkeys</span>
          <button type="button" onClick={onClose} className="text-slate-400 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-zinc-100 cursor-pointer">
            <X size={14} />
          </button>
        </div>

        <div className="divide-y divide-slate-100 dark:divide-white/[0.06] text-xs text-slate-600 dark:text-zinc-300">
          <div className="flex justify-between py-1.5">
            <span>Verify & Advance</span>
            <span className="font-mono font-semibold text-sky-600 dark:text-sky-400">Space / Enter</span>
          </div>
          <div className="flex justify-between py-1.5">
            <span>Navigate Items</span>
            <span className="font-mono font-semibold text-slate-800 dark:text-zinc-200">← (Prev) / → (Skip)</span>
          </div>
          <div className="flex justify-between py-1.5">
            <span>Map Target Ledger</span>
            <kbd className="px-1.5 py-0.5 rounded-md bg-slate-50 dark:bg-[#16161A] border border-slate-200 dark:border-white/[0.09] font-mono text-[10px]">L</kbd>
          </div>
          <div className="flex justify-between py-1.5">
            <span>Toggle Flags (Sale/Comm/Man)</span>
            <span className="font-mono font-semibold text-slate-800 dark:text-zinc-200">S / C / M</span>
          </div>
          <div className="flex justify-between py-1.5">
            <span>Switch Receipts / Payments</span>
            <span className="font-mono font-semibold text-slate-800 dark:text-zinc-200">1 / 2</span>
          </div>
        </div>

        <button 
          type="button"
          onClick={onClose} 
          className="w-full py-2 bg-sky-600 hover:bg-sky-500 text-white rounded-lg text-xs font-semibold uppercase cursor-pointer transition-colors"
        >
          Done
        </button>
      </div>
    </div>
  );
};

export default ShortcutsModal;