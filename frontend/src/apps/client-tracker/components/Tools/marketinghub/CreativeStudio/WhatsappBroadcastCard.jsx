import React, { useState } from "react";
import { FileText, Check, Copy, Send } from "lucide-react";
import { toast } from "sonner";

const WhatsappBroadcastCard = ({ lang, whatsappPost, onChangePost }) => {
  const [copiedWhatsapp, setCopiedWhatsapp] = useState(false);

  const handleCopyWhatsapp = async () => {
    try {
      await navigator.clipboard.writeText(whatsappPost || "");
      setCopiedWhatsapp(true);
      toast.success(`WhatsApp message copied (${lang.toUpperCase()})`);
      setTimeout(() => setCopiedWhatsapp(false), 2000);
    } catch {
      toast.error("Failed to copy text");
    }
  };

  const handleOpenWhatsapp = () => {
    const encoded = encodeURIComponent(whatsappPost || "");
    window.open(`https://wa.me/?text=${encoded}`, "_blank", "noopener,noreferrer");
  };

  return (
    <div className="bg-white dark:bg-[#16161A] border border-slate-200 dark:border-white/[0.09] dark:shadow-[inset_0_1px_0_0_rgba(255,255,255,0.06)] rounded-md p-5 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <FileText className="w-4 h-4 text-sky-600 dark:text-sky-400" />
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-zinc-300">
            2. WhatsApp Broadcast / Caption ({lang.toUpperCase()})
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleCopyWhatsapp}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-white hover:bg-sky-50/70 dark:bg-[#1D1D23] dark:hover:bg-[#24242C] text-slate-800 dark:text-zinc-200 border border-slate-300 dark:border-white/[0.09] text-xs font-semibold transition-colors cursor-pointer"
          >
            {copiedWhatsapp ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-500" />
                <span>Copied</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400" />
                <span>Copy Text</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={handleOpenWhatsapp}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-sky-600 hover:bg-sky-700 dark:bg-sky-500 dark:hover:bg-sky-600 text-white text-xs font-semibold transition-colors cursor-pointer"
          >
            <Send className="w-3.5 h-3.5" />
            <span>Open WhatsApp</span>
          </button>
        </div>
      </div>

      <textarea
        rows={10}
        value={whatsappPost || ""}
        onChange={(e) => onChangePost(e.target.value)}
        className="w-full p-3.5 rounded-md bg-slate-50/80 dark:bg-[#09090B] dark:shadow-[inset_0_2px_6px_rgba(0,0,0,0.65)] border border-slate-200 dark:border-white/[0.08] text-xs sm:text-sm text-slate-800 dark:text-zinc-200 leading-relaxed focus:outline-none focus:border-sky-500 resize-y"
      />
    </div>
  );
};

export default WhatsappBroadcastCard;