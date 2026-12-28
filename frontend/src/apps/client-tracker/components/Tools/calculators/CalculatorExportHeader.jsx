import React, { useState, useEffect, useRef, useMemo } from "react";
import {
  Copy,
  Send,
  Printer,
  User,
  Check,
  Globe,
  X,
  Image as ImageIcon,
  Search,
  ArrowLeft,
} from "lucide-react";
import { toast } from "sonner";
import { formatINRCompact } from "./mathUtils";

const LANGUAGES = [
  { code: "en", label: "English", short: "EN" },
  { code: "hi", label: "हिंदी", short: "हिं" },
  { code: "gu", label: "ગુજરાતી", short: "ગુ" },
];

const CalculatorExportHeader = ({
  currentCalcObj,
  isShareReady,
  exportingPng,
  onDownloadPngCard,
  copied,
  onCopyWhatsApp,
  onOpenWhatsApp,
  onPrintClientSheet,
  onBackToHub,
  crmClients = [],
  clientName,
  setClientName,
  selectedClient,
  setSelectedClient,
  lang,
  setLang,
}) => {
  const [clientDropdownOpen, setClientDropdownOpen] = useState(false);
  const clientPickerRef = useRef(null);

  useEffect(() => {
    const handleOutside = (e) => {
      if (clientPickerRef.current && !clientPickerRef.current.contains(e.target)) {
        setClientDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("touchstart", handleOutside);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("touchstart", handleOutside);
    };
  }, []);

  const filteredCrmClients = useMemo(() => {
    const q = clientName.trim().toLowerCase();
    if (!q) return crmClients.slice(0, 8);
    return crmClients
      .filter(
        (c) =>
          (c.name || "").toLowerCase().includes(q) ||
          (c.phone || "").toLowerCase().includes(q) ||
          (c.familyHead || "").toLowerCase().includes(q)
      )
      .slice(0, 8);
  }, [crmClients, clientName]);

  const ActiveIcon = currentCalcObj.icon;

  return (
    <header className="bg-slate-200/85 dark:bg-[#111114] border-b border-slate-300/80 dark:border-white/[0.08] -mt-6 sm:-mt-9 -mx-4 sm:-mx-6 px-4 sm:px-6 py-3.5 sm:py-4 lg:mt-0 lg:mx-0 lg:rounded-t-xl lg:px-7 lg:pt-6 lg:pb-5">
      {/* =================================================================== */}
      {/* TOP ROW: CALCULATOR IDENTITY (LEFT) + LANGUAGE SWITCHER (RIGHT)     */}
      {/* =================================================================== */}
      <div className="flex items-center sm:items-start justify-between gap-2.5 sm:gap-3.5">
        {/* Left: Identity */}
        <div className="flex items-center sm:items-start gap-2.5 sm:gap-3.5 min-w-0">
          <button
            type="button"
            onClick={onBackToHub}
            title="Back to All Calculators"
            aria-label="Back to All Calculators"
            className="lg:hidden w-8 h-8 sm:w-9 sm:h-9 rounded-lg bg-white dark:bg-[#16161A] hover:bg-slate-50 dark:hover:bg-[#1D1D23] text-slate-800 dark:text-zinc-300 border border-slate-200/90 dark:border-white/[0.09] flex items-center justify-center shrink-0 transition-colors cursor-pointer active:scale-95 shadow-2xs"
          >
            <ArrowLeft size={15} strokeWidth={2.4} />
          </button>

          <div className="hidden lg:flex w-11 h-11 rounded-xl bg-sky-600 dark:bg-sky-500 text-white items-center justify-center shrink-0 shadow-sm mt-0.5">
            <ActiveIcon size={21} strokeWidth={2.2} />
          </div>

          <div className="min-w-0">
            <h2
              className="text-base sm:text-2xl lg:text-[26px] font-bold text-slate-900 dark:text-zinc-100 tracking-tight leading-tight truncate"
              style={{ fontFamily: "'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, sans-serif" }}
            >
              {currentCalcObj.name}
            </h2>
            <p className="hidden sm:block text-xs sm:text-sm text-slate-500 dark:text-zinc-400 mt-1 leading-relaxed max-w-2xl">
              {currentCalcObj.subtitle}
            </p>
          </div>
        </div>

        {/* Right: Language Segmented Control */}
        <div className="inline-flex items-center bg-white dark:bg-[#16161A] border border-slate-200/90 dark:border-white/[0.09] dark:shadow-[inset_0_1px_0_0_rgba(255,255,255,0.06)] rounded-lg p-0.5 shadow-2xs shrink-0">
          <Globe size={12} className="hidden sm:block text-slate-400 ml-2 mr-1" />
          {LANGUAGES.map((item) => (
            <button
              key={item.code}
              type="button"
              onClick={() => setLang(item.code)}
              className={`px-2 sm:px-2.5 py-1 rounded-md text-[11px] font-bold transition-all cursor-pointer ${
                lang === item.code
                  ? "bg-sky-600 dark:bg-zinc-100 text-white dark:text-zinc-950 shadow-2xs"
                  : "text-slate-600 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-zinc-100"
              }`}
            >
              <span className="sm:hidden">{item.short}</span>
              <span className="hidden sm:inline">{item.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* =================================================================== */}
      {/* ACTION BAR: CLIENT SEARCH (LEFT) + EXPORT & SHARE ACTIONS (RIGHT)   */}
      {/* =================================================================== */}
      <div className="mt-3 sm:mt-4 pt-3 sm:pt-3.5 border-t border-slate-200/80 dark:border-white/[0.08] flex flex-col md:flex-row md:items-center justify-between gap-2.5 sm:gap-3">
        {/* Left: Client Search */}
        <div className="flex-1 min-w-0 md:max-w-sm lg:max-w-md" ref={clientPickerRef}>
          <div className="relative w-full">
            <div className="h-9 flex items-center gap-2 bg-white dark:bg-[#09090B] border border-slate-200/90 dark:border-white/[0.12] dark:shadow-[inset_0_2px_6px_rgba(0,0,0,0.65)] focus-within:border-sky-500 dark:focus-within:border-sky-400 focus-within:ring-2 focus-within:ring-sky-500/15 rounded-lg px-3 transition-all shadow-2xs">
              <User size={14} className="text-slate-400 shrink-0" />
              <input
                type="text"
                placeholder={
                  crmClients.length > 0
                    ? `Prepare for client (search ${crmClients.length} records)...`
                    : "Prepare for client (enter name for PDF, PNG & WhatsApp)..."
                }
                value={clientName}
                onFocus={() => setClientDropdownOpen(true)}
                onChange={(e) => {
                  setClientName(e.target.value);
                  setSelectedClient(null);
                  setClientDropdownOpen(true);
                }}
                className="text-xs font-semibold text-slate-900 dark:text-zinc-100 placeholder:font-normal placeholder:text-slate-400 dark:placeholder:text-zinc-500 bg-transparent outline-none w-full"
              />
              {clientName && (
                <button
                  type="button"
                  onClick={() => {
                    setClientName("");
                    setSelectedClient(null);
                  }}
                  aria-label="Clear client name"
                  className="text-slate-400 hover:text-slate-700 dark:hover:text-zinc-200 cursor-pointer shrink-0"
                >
                  <X size={13} />
                </button>
              )}
            </div>

            {clientDropdownOpen && filteredCrmClients.length > 0 && (
              <div className="absolute left-0 right-0 mt-1.5 rounded-lg bg-white dark:bg-gradient-to-b dark:from-[#1A1A1F] dark:to-[#121215] border border-slate-200 dark:border-white/[0.11] shadow-xl dark:shadow-[inset_0_1px_0_0_rgba(255,255,255,0.09),0_10px_28px_-10px_rgba(0,0,0,0.9)] p-1.5 z-50 max-h-64 overflow-y-auto no-scrollbar space-y-1 animate-in fade-in zoom-in-95 duration-100">
                <div className="px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-zinc-400 flex items-center gap-1.5">
                  <Search size={11} />
                  <span>CRM Client Directory</span>
                </div>
                {filteredCrmClients.map((client) => (
                  <button
                    key={client._id || client.id || client.name}
                    type="button"
                    onClick={() => {
                      setClientName(client.name || "");
                      setSelectedClient(client);
                      setClientDropdownOpen(false);
                      toast.success(`Loaded CRM profile: ${client.name}`);
                    }}
                    className="w-full flex items-center justify-between px-2.5 py-2 rounded-md text-left hover:bg-sky-50 dark:hover:bg-white/[0.04] transition-colors cursor-pointer"
                  >
                    <div className="min-w-0">
                      <div className="text-xs font-semibold text-slate-900 dark:text-zinc-100 truncate">
                        {client.name}
                      </div>
                      <div className="text-[11px] text-slate-500 dark:text-zinc-400 truncate">
                        {client.phone || client.email || "CRM Client"}
                      </div>
                    </div>
                    {Number(client.aum) > 0 && (
                      <span className="text-[11px] font-bold text-sky-700 dark:text-sky-300 bg-sky-50 dark:bg-sky-400/[0.08] border border-sky-200/70 dark:border-sky-400/35 px-2 py-0.5 rounded shrink-0 ml-2">
                        AUM: {formatINRCompact(client.aum)}
                      </span>
                    )}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right: Export & Share Actions */}
        {isShareReady && (
          <div className="flex items-center justify-between sm:justify-start gap-2 shrink-0">
            <div className="inline-flex items-center h-9 bg-white dark:bg-[#16161A] border border-slate-200/90 dark:border-white/[0.09] dark:shadow-[inset_0_1px_0_0_rgba(255,255,255,0.06)] rounded-lg overflow-hidden divide-x divide-slate-200 dark:divide-white/[0.08] shadow-2xs">
              <button
                type="button"
                onClick={onCopyWhatsApp}
                title="Copy WhatsApp Summary"
                className="h-full inline-flex items-center gap-1.5 px-2.5 sm:px-3 text-xs font-semibold text-slate-700 dark:text-zinc-300 hover:bg-slate-50 dark:hover:bg-[#1D1D23] transition-colors cursor-pointer"
              >
                {copied ? (
                  <Check size={13} className="text-emerald-600 dark:text-emerald-400" />
                ) : (
                  <Copy size={13} className="text-slate-400" />
                )}
                <span>{copied ? "Copied" : "Copy"}</span>
              </button>

              <button
                type="button"
                onClick={onDownloadPngCard}
                disabled={exportingPng}
                title="Download Branded PNG Sheet"
                className="h-full inline-flex items-center gap-1.5 px-2.5 sm:px-3 text-xs font-semibold text-slate-700 dark:text-zinc-300 hover:bg-slate-50 dark:hover:bg-[#1D1D23] transition-colors cursor-pointer disabled:opacity-50"
              >
                <ImageIcon size={13} className="text-sky-600 dark:text-sky-400" />
                <span>{exportingPng ? "Saving..." : "PNG"}</span>
              </button>

              <button
                type="button"
                onClick={onPrintClientSheet}
                title="Print / Save 1-Page PDF"
                className="h-full inline-flex items-center gap-1.5 px-2.5 sm:px-3 text-xs font-semibold text-slate-700 dark:text-zinc-300 hover:bg-slate-50 dark:hover:bg-[#1D1D23] transition-colors cursor-pointer"
              >
                <Printer size={13} className="text-slate-400" />
                <span>PDF</span>
              </button>
            </div>

            <button
              type="button"
              onClick={onOpenWhatsApp}
              className="h-9 inline-flex items-center justify-center gap-1.5 px-3.5 sm:px-4 rounded-lg text-xs font-bold bg-sky-600 hover:bg-sky-700 text-white shadow-2xs transition-colors cursor-pointer shrink-0"
            >
              <Send size={13} />
              <span>
                {selectedClient?.phone
                  ? `WhatsApp ${selectedClient.name.split(" ")[0]}`
                  : "WhatsApp"}
              </span>
            </button>
          </div>
        )}
      </div>
    </header>
  );
};

export default CalculatorExportHeader;