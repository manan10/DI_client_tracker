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
  ChevronDown,
  Share2,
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
  const [langOpen, setLangOpen] = useState(false);
  const [exportOpen, setExportOpen] = useState(false);
  const clientPickerRef = useRef(null);

  useEffect(() => {
    const handleOutside = (e) => {
      if (clientPickerRef.current && !clientPickerRef.current.contains(e.target)) {
        setClientDropdownOpen(false);
      }
      if (!e.target.closest("[data-lang-dropdown]")) {
        setLangOpen(false);
      }
      if (!e.target.closest("[data-export-dropdown]")) {
        setExportOpen(false);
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

  const activeLang = LANGUAGES.find((l) => l.code === lang) || LANGUAGES[0];

  return (
    <header className="border-b border-slate-200/80 dark:border-white/[0.08] pb-3.5 lg:px-6 lg:pt-6 lg:pb-5">
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-2.5 lg:gap-4">
        {/* Mobile Row 1: Back link on left, Language & Export on right */}
        <div className="flex items-center justify-between gap-2 lg:hidden">
          <button
            type="button"
            onClick={onBackToHub}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 dark:text-zinc-400 hover:text-sky-600 dark:hover:text-sky-400 transition-colors cursor-pointer py-1"
          >
            <ArrowLeft size={14} strokeWidth={2.2} />
            <span>All Calculators</span>
          </button>

          <div className="flex items-center gap-1.5 shrink-0">
            <div className="relative" data-lang-dropdown>
              <button
                type="button"
                onClick={() => {
                  setLangOpen((v) => !v);
                  setExportOpen(false);
                }}
                className="h-8 inline-flex items-center gap-1 px-2 rounded-lg bg-white dark:bg-[#16161A] border border-slate-200/90 dark:border-white/[0.09] text-xs font-semibold text-slate-700 dark:text-zinc-200 transition-colors cursor-pointer"
              >
                <Globe size={12} className="text-slate-400" />
                <span>{activeLang.short}</span>
                <ChevronDown size={12} className="text-slate-400" />
              </button>

              {langOpen && (
                <div className="absolute right-0 mt-1.5 w-36 rounded-lg bg-white dark:bg-[#16161A] border border-slate-200 dark:border-white/[0.11] shadow-lg p-1 z-50">
                  {LANGUAGES.map((item) => (
                    <button
                      key={item.code}
                      type="button"
                      onClick={() => {
                        setLang(item.code);
                        setLangOpen(false);
                      }}
                      className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                        lang === item.code
                          ? "bg-sky-50 dark:bg-sky-400/10 text-sky-700 dark:text-sky-300"
                          : "text-slate-700 dark:text-zinc-300 hover:bg-slate-50 dark:hover:bg-white/[0.04]"
                      }`}
                    >
                      <span>{item.label}</span>
                      {lang === item.code && <Check size={12} />}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {isShareReady && (
              <div className="relative" data-export-dropdown>
                <button
                  type="button"
                  onClick={() => {
                    setExportOpen((v) => !v);
                    setLangOpen(false);
                  }}
                  className="h-8 inline-flex items-center gap-1 px-2.5 rounded-lg bg-sky-600 hover:bg-sky-700 text-white text-xs font-bold shadow-2xs transition-colors cursor-pointer"
                >
                  <Share2 size={12} />
                  <span>Export</span>
                  <ChevronDown size={12} className="opacity-80" />
                </button>

                {exportOpen && (
                  <div className="absolute right-0 mt-1.5 w-52 rounded-lg bg-white dark:bg-[#16161A] border border-slate-200 dark:border-white/[0.11] shadow-xl p-1.5 z-50 space-y-0.5">
                    <button
                      type="button"
                      onClick={() => {
                        onCopyWhatsApp();
                        setExportOpen(false);
                      }}
                      className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-md text-xs font-semibold text-slate-700 dark:text-zinc-200 hover:bg-slate-50 dark:hover:bg-white/[0.04] transition-colors cursor-pointer text-left"
                    >
                      {copied ? (
                        <Check size={14} className="text-emerald-600 dark:text-emerald-400 shrink-0" />
                      ) : (
                        <Copy size={14} className="text-slate-400 shrink-0" />
                      )}
                      <span>{copied ? "Copied Summary" : "Copy WhatsApp Summary"}</span>
                    </button>

                    <button
                      type="button"
                      disabled={exportingPng}
                      onClick={() => {
                        onDownloadPngCard();
                        setExportOpen(false);
                      }}
                      className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-md text-xs font-semibold text-slate-700 dark:text-zinc-200 hover:bg-slate-50 dark:hover:bg-white/[0.04] transition-colors cursor-pointer text-left disabled:opacity-50"
                    >
                      <ImageIcon size={14} className="text-sky-600 dark:text-sky-400 shrink-0" />
                      <span>{exportingPng ? "Saving PNG..." : "Download PNG Sheet"}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        onPrintClientSheet();
                        setExportOpen(false);
                      }}
                      className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-md text-xs font-semibold text-slate-700 dark:text-zinc-200 hover:bg-slate-50 dark:hover:bg-white/[0.04] transition-colors cursor-pointer text-left"
                    >
                      <Printer size={14} className="text-slate-400 shrink-0" />
                      <span>Print / Save 1-Page PDF</span>
                    </button>

                    <div className="my-1 border-t border-slate-100 dark:border-white/[0.08]" />

                    <button
                      type="button"
                      onClick={() => {
                        onOpenWhatsApp();
                        setExportOpen(false);
                      }}
                      className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-md text-xs font-bold text-emerald-700 dark:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-500/10 transition-colors cursor-pointer text-left"
                    >
                      <Send size={14} className="shrink-0" />
                      <span>
                        {selectedClient?.phone
                          ? `WhatsApp ${selectedClient.name.split(" ")[0]}`
                          : "Send via WhatsApp"}
                      </span>
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Title & Subtitle (own full-width row on mobile, left side on desktop) */}
        <div className="min-w-0">
          <h2
            className="text-xl lg:text-2xl font-bold text-slate-900 dark:text-zinc-100 tracking-tight leading-tight truncate"
            style={{ fontFamily: "'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, sans-serif" }}
          >
            {currentCalcObj.name}
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-zinc-400 mt-0.5 leading-snug max-w-2xl">
            {currentCalcObj.subtitle}
          </p>
        </div>

        {/* Right Toolbar: Client Search (all screens) + Language & Export (desktop only, since mobile renders them in Row 1) */}
        <div className="flex items-center gap-2 shrink-0">
          {/* Client Search */}
          <div className="relative flex-1 lg:flex-initial lg:w-64 xl:w-72" ref={clientPickerRef}>
            <div className="h-9 flex items-center gap-2 bg-white dark:bg-[#09090B] border border-slate-200/90 dark:border-white/[0.12] focus-within:border-sky-500 dark:focus-within:border-sky-400 focus-within:ring-2 focus-within:ring-sky-500/15 rounded-lg px-2.5 transition-all">
              <User size={13} className="text-slate-400 shrink-0" />
              <input
                type="text"
                placeholder={
                  crmClients.length > 0
                    ? `Prepare for client (${crmClients.length})...`
                    : "Prepare for client..."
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
              <div className="absolute left-0 right-0 lg:w-72 mt-1.5 rounded-lg bg-white dark:bg-[#16161A] border border-slate-200 dark:border-white/[0.11] shadow-xl p-1.5 z-50 max-h-64 overflow-y-auto no-scrollbar space-y-1">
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

          {/* Desktop Language & Export Dropdowns */}
          <div className="hidden lg:flex items-center gap-2 shrink-0">
            <div className="relative" data-lang-dropdown>
              <button
                type="button"
                onClick={() => {
                  setLangOpen((v) => !v);
                  setExportOpen(false);
                }}
                className="h-9 inline-flex items-center gap-1.5 px-2.5 rounded-lg bg-white dark:bg-[#16161A] border border-slate-200/90 dark:border-white/[0.09] hover:border-slate-300 dark:hover:border-white/20 text-xs font-semibold text-slate-700 dark:text-zinc-200 transition-colors cursor-pointer"
              >
                <Globe size={13} className="text-slate-400" />
                <span>{activeLang.label}</span>
                <ChevronDown size={12} className="text-slate-400" />
              </button>

              {langOpen && (
                <div className="absolute right-0 mt-1.5 w-36 rounded-lg bg-white dark:bg-[#16161A] border border-slate-200 dark:border-white/[0.11] shadow-lg p-1 z-50">
                  {LANGUAGES.map((item) => (
                    <button
                      key={item.code}
                      type="button"
                      onClick={() => {
                        setLang(item.code);
                        setLangOpen(false);
                      }}
                      className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                        lang === item.code
                          ? "bg-sky-50 dark:bg-sky-400/10 text-sky-700 dark:text-sky-300"
                          : "text-slate-700 dark:text-zinc-300 hover:bg-slate-50 dark:hover:bg-white/[0.04]"
                      }`}
                    >
                      <span>{item.label}</span>
                      {lang === item.code && <Check size={12} />}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {isShareReady && (
              <div className="relative" data-export-dropdown>
                <button
                  type="button"
                  onClick={() => {
                    setExportOpen((v) => !v);
                    setLangOpen(false);
                  }}
                  className="h-9 inline-flex items-center gap-1.5 px-3 rounded-lg bg-sky-600 hover:bg-sky-700 text-white text-xs font-bold shadow-2xs transition-colors cursor-pointer"
                >
                  <Share2 size={13} />
                  <span>Export</span>
                  <ChevronDown size={12} className="opacity-80" />
                </button>

                {exportOpen && (
                  <div className="absolute right-0 mt-1.5 w-52 rounded-lg bg-white dark:bg-[#16161A] border border-slate-200 dark:border-white/[0.11] shadow-xl p-1.5 z-50 space-y-0.5">
                    <button
                      type="button"
                      onClick={() => {
                        onCopyWhatsApp();
                        setExportOpen(false);
                      }}
                      className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-md text-xs font-semibold text-slate-700 dark:text-zinc-200 hover:bg-slate-50 dark:hover:bg-white/[0.04] transition-colors cursor-pointer text-left"
                    >
                      {copied ? (
                        <Check size={14} className="text-emerald-600 dark:text-emerald-400 shrink-0" />
                      ) : (
                        <Copy size={14} className="text-slate-400 shrink-0" />
                      )}
                      <span>{copied ? "Copied Summary" : "Copy WhatsApp Summary"}</span>
                    </button>

                    <button
                      type="button"
                      disabled={exportingPng}
                      onClick={() => {
                        onDownloadPngCard();
                        setExportOpen(false);
                      }}
                      className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-md text-xs font-semibold text-slate-700 dark:text-zinc-200 hover:bg-slate-50 dark:hover:bg-white/[0.04] transition-colors cursor-pointer text-left disabled:opacity-50"
                    >
                      <ImageIcon size={14} className="text-sky-600 dark:text-sky-400 shrink-0" />
                      <span>{exportingPng ? "Saving PNG..." : "Download PNG Sheet"}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        onPrintClientSheet();
                        setExportOpen(false);
                      }}
                      className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-md text-xs font-semibold text-slate-700 dark:text-zinc-200 hover:bg-slate-50 dark:hover:bg-white/[0.04] transition-colors cursor-pointer text-left"
                    >
                      <Printer size={14} className="text-slate-400 shrink-0" />
                      <span>Print / Save 1-Page PDF</span>
                    </button>

                    <div className="my-1 border-t border-slate-100 dark:border-white/[0.08]" />

                    <button
                      type="button"
                      onClick={() => {
                        onOpenWhatsApp();
                        setExportOpen(false);
                      }}
                      className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-md text-xs font-bold text-emerald-700 dark:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-500/10 transition-colors cursor-pointer text-left"
                    >
                      <Send size={14} className="shrink-0" />
                      <span>
                        {selectedClient?.phone
                          ? `WhatsApp ${selectedClient.name.split(" ")[0]}`
                          : "Send via WhatsApp"}
                      </span>
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};

export default CalculatorExportHeader;