import React from 'react';
import { Keyboard, X } from 'lucide-react';

const KeyboardShortcutsModal = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  const shortcuts = [
    { label: "Navigate Vouchers", keys: ["↑", "↓", "or", "J", "K"] },
    { label: "Verify & Advance", keys: ["Enter", "Space"] },
    { label: "Toggle Voucher Accordion List", keys: ["A"] },
    { label: "Override Target Ledger", keys: ["L"] },
    { label: "Set Invoice Billing Date", keys: ["D"] },
    { label: "Toggle CGST / SGST / IGST", keys: ["C", "S", "I"] },
    { label: "Dismiss Dialogs", keys: ["Esc"] },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-950/70 dark:bg-black/75 backdrop-blur-xs p-0 sm:p-4 animate-in fade-in duration-150">
      <div className="bg-white dark:bg-gradient-to-b dark:from-[#1A1A1F] dark:to-[#121215] w-full max-w-md rounded-t-[24px] sm:rounded-lg shadow-2xl dark:shadow-[inset_0_1px_0_0_rgba(255,255,255,0.09),0_10px_28px_-10px_rgba(0,0,0,0.9)] border-t sm:border border-slate-200 dark:border-white/[0.11] p-5 space-y-4">
        <div className="sm:hidden flex justify-center -mt-1">
          <div className="w-10 h-1 rounded-full bg-slate-300 dark:bg-zinc-700" />
        </div>
        
        <div className="flex items-center justify-between border-b border-slate-200 dark:border-white/[0.08] pb-3">
          <div className="flex items-center gap-2 text-slate-900 dark:text-zinc-100">
            <Keyboard size={16} className="text-sky-500 dark:text-sky-400" />
            <h3 className="text-sm font-bold uppercase tracking-wider">Sales Keyboard Shortcuts</h3>
          </div>
          <button 
            type="button"
            onClick={onClose}
            className="cursor-pointer p-1 text-slate-400 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-zinc-100 rounded-md"
          >
            <X size={15} />
          </button>
        </div>

        <div className="space-y-2 text-xs">
          {shortcuts.map((s, idx) => (
            <div key={idx} className="flex items-center justify-between py-1 border-b border-slate-100 dark:border-white/[0.06] last:border-none">
              <span className="text-slate-500 dark:text-zinc-400">{s.label}</span>
              <div className="flex items-center gap-1 font-mono">
                {s.keys.map((k, kIdx) => (
                  <span key={kIdx}>
                    {k === "or" ? (
                      <span className="text-slate-400 text-[10px] px-0.5">or</span>
                    ) : (
                      <kbd className="px-1.5 py-0.5 rounded-md bg-slate-50 dark:bg-[#16161A] text-[10px] font-semibold text-slate-700 dark:text-zinc-200 border border-slate-200 dark:border-white/[0.09]">
                        {k}
                      </kbd>
                    )}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>

        <button 
          type="button"
          onClick={onClose}
          className="cursor-pointer w-full py-2 bg-sky-600 hover:bg-sky-500 text-white rounded-lg text-xs font-semibold uppercase tracking-wider transition-colors"
        >
          Got It
        </button>
      </div>
    </div>
  );
};

export default KeyboardShortcutsModal;