import React, { useState, useEffect } from "react";
import {
  X, Check, Loader2, Search, Briefcase, AlignLeft, 
  ChevronRight, UserPlus, Settings, IndianRupee,
  Layers
} from "lucide-react";
import { useApi } from "../../../../../shared/hooks/useApi";
import { useVisualViewportModal } from "../../../../../shared/hooks/useVisualViewportModal";
import { toast } from "sonner";

const PRIORITIES = [
  { id: "LOW", label: "Low", activeClass: "bg-slate-800 text-white dark:bg-zinc-100 dark:text-zinc-950", bg: "bg-slate-500" },
  { id: "MEDIUM", label: "Medium", activeClass: "bg-sky-600 text-white", bg: "bg-sky-600" },
  { id: "HIGH", label: "High", activeClass: "bg-amber-600 text-white", bg: "bg-amber-600" },
  { id: "URGENT", label: "Urgent", activeClass: "bg-rose-600 text-white", bg: "bg-rose-600" },
];

const CATEGORIES = ["Ops", "Advisory", "Compliance", "Banking", "Documentation"];

const NewTicketPanel = ({ isOpen, onClose, onCreated }) => {
  const { request } = useApi();
  const { containerStyle, sheetStyle } = useVisualViewportModal(isOpen);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSearching, setIsSearching] = useState(false);
  const [clients, setClients] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  
  const [category, setCategory] = useState("FINANCIAL");

  const [formData, setFormData] = useState({
    title: "",
    client: "",
    clientName: "",
    category: "Ops",
    priority: "MEDIUM",
    description: "",
  });

  useEffect(() => {
    const delayDebounceFn = setTimeout(async () => {
      if (isOpen && searchTerm.length > 1 && !formData.client) {
        setIsSearching(true);
        const res = await request(`/clients?search=${searchTerm}`);
        if (res?.success) setClients(res.data);
        setIsSearching(false);
      }
    }, 300);
    return () => clearTimeout(delayDebounceFn);
  }, [searchTerm, isOpen, request, formData.client]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.client || !formData.title)
      return toast.error("Missing required fields");

    setIsSubmitting(true);
    const res = await request("/tasks", "POST", {
      title: formData.title,
      client: formData.client,
      priority: formData.priority,
      category: formData.category,
      description: formData.description,
      meta: { type: category } 
    });

    if (res?.success) {
      toast.success("Ticket generated successfully");
      onCreated(res.data);
      handleClose();
    }
    setIsSubmitting(false);
  };

  const handleClose = () => {
    setFormData({
      title: "",
      client: "",
      clientName: "",
      category: "Ops",
      priority: "MEDIUM",
      description: "",
    });
    setSearchTerm("");
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div
      style={containerStyle}
      className="fixed inset-0 z-50 flex items-end sm:items-stretch justify-end"
    >
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Sora:wght@400;500;600;700&display=swap');
        .sora-font {
          font-family: 'Sora', -apple-system, BlinkMacSystemFont, sans-serif;
        }
      `}</style>

      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-slate-900/50 dark:bg-black/75 backdrop-blur-xs transition-opacity"
        onClick={handleClose}
      />

      {/* Drawer Panel */}
      <div
        style={sheetStyle}
        className="relative w-full max-w-xl bg-slate-50 dark:bg-[#09090B] h-[90dvh] sm:h-full shadow-2xl flex flex-col animate-in slide-in-from-bottom sm:slide-in-from-right duration-300 ease-out border-t sm:border-t-0 sm:border-l border-slate-200 dark:border-white/[0.11] rounded-t-2xl sm:rounded-none overflow-hidden pb-[env(safe-area-inset-bottom)] sm:pb-0"
      >
        <div className="sm:hidden w-10 h-1 bg-slate-300 dark:bg-white/20 rounded-full mx-auto mt-2.5 shrink-0" />

        {/* Header */}
        <div className="px-6 md:px-7 py-4 border-b border-slate-200 dark:border-white/[0.08] shrink-0 flex items-center justify-between bg-white dark:bg-[#111114]">
          <div className="flex items-center gap-3.5">
            <div className="p-2 rounded-lg bg-sky-50 dark:bg-sky-400/[0.08] flex items-center justify-center text-sky-600 dark:text-sky-400 border border-sky-200/80 dark:border-sky-400/35">
              <Layers size={18} strokeWidth={2.2} />
            </div>
            <div>
              <h2 className="sora-font text-base sm:text-lg font-bold tracking-tight text-slate-900 dark:text-zinc-100">
                New{" "}
                <span className="font-normal text-sky-600 dark:text-sky-300">
                  Ticket
                </span>
              </h2>
              <p className="text-xs text-slate-500 dark:text-zinc-400 mt-0.5">
                Log and assign operational tasks for fulfillment.
              </p>
            </div>
          </div>
          <button
            onClick={handleClose}
            className="p-1.5 rounded-md text-slate-400 hover:text-slate-900 dark:text-zinc-400 dark:hover:text-zinc-100 hover:bg-slate-100 dark:hover:bg-white/[0.06] transition-colors cursor-pointer"
          >
            <X size={18} />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto px-6 md:px-7 py-5 space-y-5 text-left">

          {/* Workflow Type Selector */}
          <div className="space-y-2">
            <label className="text-[11px] font-semibold text-slate-500 dark:text-zinc-400 uppercase tracking-wider block">Workflow Type</label>
            <div className="grid grid-cols-2 gap-1 p-1 bg-slate-100/90 dark:bg-[#111114] rounded-lg border border-slate-200/80 dark:border-white/[0.08]">
              <button
                type="button"
                onClick={() => setCategory("FINANCIAL")}
                className={`flex items-center justify-center gap-2 py-2 rounded-md text-xs font-semibold transition-colors cursor-pointer ${category === 'FINANCIAL' ? 'bg-white dark:bg-zinc-100 text-sky-600 dark:text-zinc-950 shadow-2xs' : 'text-slate-500 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-zinc-100'}`}
              >
                <IndianRupee size={13} strokeWidth={2.2} /> Financial
              </button>
              <button
                type="button"
                onClick={() => setCategory("SERVICE")}
                className={`flex items-center justify-center gap-2 py-2 rounded-md text-xs font-semibold transition-colors cursor-pointer ${category === 'SERVICE' ? 'bg-white dark:bg-zinc-100 text-sky-600 dark:text-zinc-950 shadow-2xs' : 'text-slate-500 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-zinc-100'}`}
              >
                <Settings size={13} strokeWidth={2.2} /> Service
              </button>
            </div>
          </div>

          {/* Account Link Selection */}
          <div className="bg-white dark:bg-gradient-to-b dark:from-[#1A1A1F] dark:to-[#121215] p-4 rounded-lg border border-slate-200 dark:border-white/[0.11] dark:shadow-[inset_0_1px_0_0_rgba(255,255,255,0.09),0_10px_28px_-10px_rgba(0,0,0,0.9)] space-y-2.5">
            <div className="flex items-center gap-1.5 text-slate-500 dark:text-zinc-400">
              <UserPlus size={12} className="text-sky-500 dark:text-sky-400" strokeWidth={2.2} />
              <span className="text-[11px] font-semibold uppercase tracking-wider">Account Link</span>
            </div>

            <div className="relative">
              <div className={`flex items-center gap-2.5 px-3 py-2.5 rounded-lg border transition-colors ${formData.client ? "border-sky-500 dark:border-sky-400/50 bg-sky-50/40 dark:bg-sky-400/[0.08]" : "border-slate-200 dark:border-white/[0.12] bg-slate-50 dark:bg-[#09090B] dark:shadow-[inset_0_2px_6px_rgba(0,0,0,0.65)] focus-within:border-sky-500"}`}>
                {isSearching ? <Loader2 size={14} className="animate-spin text-sky-500 shrink-0" /> : <Search size={14} className="text-slate-400 dark:text-zinc-500 shrink-0" />}
                <input
                  placeholder={formData.clientName || "Search client name or PAN..."}
                  className="bg-transparent border-none outline-none text-xs w-full text-slate-900 dark:text-zinc-100 placeholder:text-slate-400 dark:placeholder:text-zinc-500"
                  value={searchTerm}
                  onChange={(e) => {
                    setSearchTerm(e.target.value);
                    if (formData.client) setFormData({ ...formData, client: "", clientName: "" });
                  }}
                />
              </div>

              {searchTerm && !formData.client && (
                <div className="absolute top-full left-0 right-0 mt-1.5 bg-white dark:bg-gradient-to-b dark:from-[#1A1A1F] dark:to-[#121215] border border-slate-200 dark:border-white/[0.11] rounded-lg shadow-xl dark:shadow-[inset_0_1px_0_0_rgba(255,255,255,0.09),0_10px_28px_-10px_rgba(0,0,0,0.9)] z-50 max-h-56 overflow-y-auto">
                  {clients.map((c) => (
                    <button
                      key={c._id}
                      type="button"
                      onClick={() => {
                        setFormData({ ...formData, client: c._id, clientName: c.name });
                        setSearchTerm("");
                      }}
                      className="w-full px-3.5 py-2.5 flex items-center justify-between hover:bg-slate-50 dark:hover:bg-white/[0.04] border-b last:border-0 border-slate-100 dark:border-white/[0.06] cursor-pointer text-left"
                    >
                      <div>
                        <div className="sora-font text-xs font-semibold text-slate-900 dark:text-zinc-100">{c.name}</div>
                        <div className="text-[11px] font-mono text-slate-500 dark:text-zinc-400">{c.pan}</div>
                      </div>
                      <ChevronRight size={14} className="text-slate-400 dark:text-zinc-500" />
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Task Info & Title */}
          <div className="bg-white dark:bg-gradient-to-b dark:from-[#1A1A1F] dark:to-[#121215] p-4 rounded-lg border border-slate-200 dark:border-white/[0.11] dark:shadow-[inset_0_1px_0_0_rgba(255,255,255,0.09),0_10px_28px_-10px_rgba(0,0,0,0.9)] space-y-4">
            <div className="space-y-2">
              <div className="flex items-center gap-1.5 text-slate-500 dark:text-zinc-400">
                <Briefcase size={12} className="text-sky-500 dark:text-sky-400" strokeWidth={2.2} />
                <span className="text-[11px] font-semibold uppercase tracking-wider">Task Specification</span>
              </div>
              <input
                required
                placeholder="Enter operation title..."
                className="w-full bg-slate-50 dark:bg-[#09090B] border border-slate-200 dark:border-white/[0.12] dark:shadow-[inset_0_2px_6px_rgba(0,0,0,0.65)] rounded-lg px-3.5 py-2.5 text-xs font-medium text-slate-900 dark:text-zinc-100 outline-none focus:border-sky-500 focus:bg-white dark:focus:bg-[#09090B] transition-colors placeholder:text-slate-400 dark:placeholder:text-zinc-500"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              />
            </div>

            <div className="space-y-2">
              <label className="text-[11px] font-semibold text-slate-500 dark:text-zinc-400 uppercase tracking-wider block">Workflow Category</label>
              <div className="flex flex-wrap gap-2">
                {CATEGORIES.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setFormData({ ...formData, category: cat })}
                    className={`px-3 py-1.5 rounded-md text-xs font-semibold border transition-colors cursor-pointer ${formData.category === cat ? "border-sky-300 dark:border-sky-400/35 bg-sky-50/80 dark:bg-sky-400/[0.08] text-sky-700 dark:text-sky-300" : "border-slate-200 dark:border-white/[0.09] bg-slate-50 dark:bg-[#16161A] dark:shadow-[inset_0_1px_0_0_rgba(255,255,255,0.06)] text-slate-600 dark:text-zinc-300 hover:border-slate-300 dark:hover:bg-[#1D1D23] dark:hover:border-white/[0.18]"}`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-[11px] font-semibold text-slate-500 dark:text-zinc-400 uppercase tracking-wider block">Urgency Level</label>
              <div className="flex p-1 bg-slate-100/90 dark:bg-[#09090B] rounded-lg border border-slate-200/80 dark:border-white/[0.08]">
                {PRIORITIES.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => setFormData({ ...formData, priority: p.id })}
                    className={`flex-1 py-2 rounded-md text-xs font-semibold transition-colors cursor-pointer ${formData.priority === p.id ? p.activeClass : "text-slate-500 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-zinc-100"}`}
                  >
                    {p.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Instructions / Notes */}
          <div className="bg-white dark:bg-gradient-to-b dark:from-[#1A1A1F] dark:to-[#121215] p-4 rounded-lg border border-slate-200 dark:border-white/[0.11] dark:shadow-[inset_0_1px_0_0_rgba(255,255,255,0.09),0_10px_28px_-10px_rgba(0,0,0,0.9)] space-y-2">
            <div className="flex items-center gap-1.5 text-slate-500 dark:text-zinc-400">
              <AlignLeft size={12} className="text-sky-500 dark:text-sky-400" strokeWidth={2.2} />
              <span className="text-[11px] font-semibold uppercase tracking-wider">Instructions</span>
            </div>
            <textarea
              rows={3}
              placeholder="Enter internal process notes or client instructions..."
              className="w-full bg-slate-50 dark:bg-[#09090B] border border-slate-200 dark:border-white/[0.12] dark:shadow-[inset_0_2px_6px_rgba(0,0,0,0.65)] rounded-lg p-3.5 text-xs text-slate-900 dark:text-zinc-100 outline-none focus:border-sky-500 focus:bg-white dark:focus:bg-[#09090B] transition-colors resize-none leading-relaxed placeholder:text-slate-400 dark:placeholder:text-zinc-500"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            />
          </div>
        </form>

        {/* Footer */}
        <div className="px-6 md:px-7 py-4 border-t border-slate-200 dark:border-white/[0.08] flex items-center justify-between bg-white dark:bg-[#111114] shrink-0">
          <button
            type="button"
            onClick={handleClose}
            className="text-xs font-medium text-slate-500 dark:text-zinc-400 hover:text-rose-600 dark:hover:text-rose-400 transition-colors cursor-pointer"
          >
            Discard
          </button>
          <button
            onClick={handleSubmit}
            disabled={isSubmitting || !formData.client || !formData.title}
            className="bg-sky-600 hover:bg-sky-500 text-white px-5 py-2.5 rounded-lg font-semibold text-xs tracking-wide disabled:opacity-35 transition-all active:scale-[0.99] cursor-pointer disabled:cursor-not-allowed flex items-center gap-2"
          >
            {isSubmitting && <Loader2 size={14} className="animate-spin" />}
            <span>{isSubmitting ? "Processing..." : "Create Ticket"}</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default NewTicketPanel;