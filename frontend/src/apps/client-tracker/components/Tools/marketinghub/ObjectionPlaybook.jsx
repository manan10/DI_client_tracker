import React, { useState, useMemo, useEffect } from "react";
import {
  Search,
  Send,
  ChevronDown,
  Copy,
  Check,
  ChevronsUpDown,
  Plus,
  Wand2,
  Loader2,
  Trash2,
  X
} from "lucide-react";
import { toast } from "sonner";
import { useApi } from "../../../../../shared/hooks/useApi";
import { OBJECTION_PLAYBOOK } from "./objectionPlaybookData";

const CUSTOM_STORAGE_KEY = "dalal_custom_objections_v1";

const loadCustomObjections = () => {
  try {
    const raw = localStorage.getItem(CUSTOM_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

const ObjectionPlaybook = ({ lang = "en" }) => {
  const { request } = useApi();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [openIds, setOpenIds] = useState({});
  const [copiedId, setCopiedId] = useState(null);

  // Custom Questions & AI Answer State
  const [customObjections, setCustomObjections] = useState(loadCustomObjections);
  const [showComposer, setShowComposer] = useState(false);
  const [customQuestion, setCustomQuestion] = useState("");
  const [customCategory, setCustomCategory] = useState("Custom");
  const [customContext, setCustomContext] = useState("");
  const [manualMode, setManualMode] = useState(false);
  const [manualReframe, setManualReframe] = useState("");
  const [manualMath, setManualMath] = useState("");
  const [manualAction, setManualAction] = useState("");
  const [isGeneratingAI, setIsGeneratingAI] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(CUSTOM_STORAGE_KEY, JSON.stringify(customObjections));
    } catch {
      // Ignore storage quota errors
    }
  }, [customObjections]);

  const allObjections = useMemo(
    () => [...customObjections, ...OBJECTION_PLAYBOOK],
    [customObjections]
  );

  const presetCategories = useMemo(
    () => Array.from(new Set(OBJECTION_PLAYBOOK.map((o) => o.category))),
    []
  );

  const categories = useMemo(() => {
    const unique = Array.from(new Set(allObjections.map((o) => o.category)));
    return ["All", ...unique];
  }, [allObjections]);

  const getText = (fieldObj) =>
    fieldObj?.[lang] || fieldObj?.en || "";

  const filteredObjections = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return allObjections.filter((item) => {
      const matchesCat =
        selectedCategory === "All" || item.category === selectedCategory;
      if (!matchesCat) return false;
      if (!q) return true;

      return (
        item.category.toLowerCase().includes(q) ||
        (item.objection?.en || "").toLowerCase().includes(q) ||
        (item.objection?.hi || "").toLowerCase().includes(q) ||
        (item.objection?.gu || "").toLowerCase().includes(q) ||
        (item.reframe?.en || "").toLowerCase().includes(q) ||
        (item.mathExample?.en || "").toLowerCase().includes(q)
      );
    });
  }, [allObjections, searchQuery, selectedCategory]);

  const toggleAccordion = (id) => {
    setOpenIds((prev) => ({
      ...prev,
      [id]: !prev[id]
    }));
  };

  const anyOpen = filteredObjections.some((item) => !!openIds[item.id]);

  const handleToggleAll = () => {
    if (anyOpen) {
      setOpenIds({});
    } else {
      const allMap = {};
      filteredObjections.forEach((item) => {
        allMap[item.id] = true;
      });
      setOpenIds(allMap);
    }
  };

  const formatFullReply = (item) => {
    return [
      `*${getText(item.objection)}*`,
      ``,
      `1️⃣ *Perspective:* ${getText(item.reframe)}`,
      ``,
      `2️⃣ *The Numbers:* ${getText(item.mathExample)}`,
      ``,
      `3️⃣ *Recommended Approach:* ${getText(item.actionStep)}`,
      ``,
      `_— Dalal Investments_`
    ].join("\n");
  };

  const handleCopyReply = async (e, item) => {
    e.stopPropagation();
    try {
      await navigator.clipboard.writeText(formatFullReply(item));
      setCopiedId(item.id);
      toast.success("Full advisory response copied");
      setTimeout(() => setCopiedId(null), 2000);
    } catch {
      toast.error("Unable to copy");
    }
  };

  const handleSendWhatsapp = (e, item) => {
    e.stopPropagation();
    const msg = formatFullReply(item);
    window.open(
      `https://wa.me/?text=${encodeURIComponent(msg)}`,
      "_blank",
      "noopener,noreferrer"
    );
  };

  const resetComposer = () => {
    setCustomQuestion("");
    setCustomContext("");
    setManualReframe("");
    setManualMath("");
    setManualAction("");
    setManualMode(false);
    setShowComposer(false);
  };

  const addCustomEntry = (entry) => {
    setCustomObjections((prev) => [entry, ...prev]);
    setSelectedCategory("All");
    setSearchQuery("");
    setOpenIds((prev) => ({ ...prev, [entry.id]: true }));
    resetComposer();
  };

  const handleGenerateAIAnswer = async (e) => {
    e?.preventDefault();
    const q = customQuestion.trim();
    if (q.length < 5) {
      toast.error("Enter a client question (at least 5 characters).");
      return;
    }

    setIsGeneratingAI(true);
    try {
      const res = await request("/ai/objection-answer", "POST", {
        question: q,
        category: customCategory,
        context: customContext.trim()
      });

      if (res?.success && res.data) {
        const d = res.data;
        const newEntry = {
          id: `custom-ai-${Date.now()}`,
          isCustom: true,
          isAI: true,
          category: d.category || customCategory || "Custom",
          objection: d.objection || { en: `“${q}”`, hi: `“${q}”`, gu: `“${q}”` },
          reframe: d.reframe,
          mathExample: d.mathExample,
          actionStep: d.actionStep
        };
        addCustomEntry(newEntry);
        toast.success("AI advisory response added to playbook!");
      } else {
        toast.error(res?.message || "Failed to generate AI answer.");
      }
    } catch (err) {
      toast.error(err?.message || "Failed to generate AI answer.");
    } finally {
      setIsGeneratingAI(false);
    }
  };

  const handleSaveManualQuestion = (e) => {
    e.preventDefault();
    const q = customQuestion.trim();
    if (q.length < 5) {
      toast.error("Enter a client question (at least 5 characters).");
      return;
    }
    if (!manualReframe.trim() || !manualAction.trim()) {
      toast.error("Enter at least the Reframe and Recommended Next Step.");
      return;
    }

    const quoted = q.startsWith("“") ? q : `“${q}”`;
    const newEntry = {
      id: `custom-manual-${Date.now()}`,
      isCustom: true,
      isAI: false,
      category: customCategory || "Custom",
      objection: { en: quoted, hi: quoted, gu: quoted },
      reframe: { en: manualReframe.trim() },
      mathExample: {
        en:
          manualMath.trim() ||
          "Tailor this illustration with the client's specific SIP amount and horizon."
      },
      actionStep: { en: manualAction.trim() }
    };
    addCustomEntry(newEntry);
    toast.success("Custom question added to playbook");
  };

  const handleDeleteCustom = (e, id) => {
    e.stopPropagation();
    setCustomObjections((prev) => prev.filter((item) => item.id !== id));
    toast.success("Custom question removed");
  };

  const openComposerWithSearch = () => {
    setCustomQuestion(searchQuery.trim());
    setShowComposer(true);
  };

  return (
    <div className="space-y-4 w-full min-w-0">
      <style>{`
        .no-scrollbar::-webkit-scrollbar {
          display: none;
        }
        .no-scrollbar {
          -ms-overflow-style: none;
          scrollbar-width: none;
        }
      `}</style>

      {/* Search & Category Filter Bar (Unboxed) */}
      <div className="space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 sm:gap-3">
          <div className="relative flex-1 sm:max-w-lg min-w-0">
            <Search className="w-4 h-4 text-sky-600 dark:text-sky-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search client objection (e.g., all-time high, direct plan, FD, gold, LIC)..."
              className="w-full pl-9 pr-3.5 py-2.5 sm:py-2 rounded-md bg-white dark:bg-[#09090B] border border-slate-300 dark:border-white/[0.12] text-xs sm:text-sm text-slate-900 dark:text-zinc-100 focus:outline-none focus:border-sky-500"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between sm:justify-end gap-2">
            <span className="text-xs font-semibold text-slate-500 dark:text-zinc-400 tabular-nums mr-1">
              {filteredObjections.length} Topics
            </span>

            <button
              type="button"
              onClick={handleToggleAll}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-white hover:bg-slate-50 dark:bg-[#1D1D23] dark:hover:bg-[#24242C] text-xs font-semibold text-slate-700 dark:text-zinc-200 border border-slate-200 dark:border-white/[0.08] transition-colors cursor-pointer"
            >
              <ChevronsUpDown className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400" />
              <span>{anyOpen ? "Collapse All" : "Expand All"}</span>
            </button>

            <button
              type="button"
              onClick={() => setShowComposer((v) => !v)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold border transition-colors cursor-pointer ${
                showComposer
                  ? "bg-slate-200 dark:bg-[#24242C] text-slate-800 dark:text-zinc-100 border-slate-300 dark:border-white/[0.14]"
                  : "bg-sky-600 hover:bg-sky-700 dark:bg-sky-500 dark:hover:bg-sky-600 text-white border-sky-600 dark:border-sky-500"
              }`}
            >
              {showComposer ? (
                <>
                  <X className="w-3.5 h-3.5" />
                  <span>Close</span>
                </>
              ) : (
                <>
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Question</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Category Pills (Hidden Scrollbar on mobile, wrapped on sm+) */}
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar sm:flex-wrap pb-0.5">
          {categories.map((cat) => {
            const isSelected = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`px-3 py-1.5 sm:px-2.5 sm:py-1 rounded-full sm:rounded-md text-[11px] font-semibold shrink-0 border transition-all touch-manipulation active:scale-95 cursor-pointer ${
                  isSelected
                    ? "bg-sky-600 text-white border-sky-600 dark:bg-sky-500 dark:border-sky-500"
                    : "bg-white dark:bg-[#16161A] text-slate-600 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-zinc-100 border-slate-200 dark:border-white/[0.08] hover:border-sky-400 dark:hover:border-sky-400/50"
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>
      </div>

      {/* Custom Question + AI Answer Composer */}
      {showComposer && (
        <div className="bg-white dark:bg-[#16161A] border border-sky-200 dark:border-sky-500/30 rounded-xl sm:rounded-md p-4 sm:p-5 space-y-3.5 shadow-xs">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Wand2 className="w-4 h-4 text-sky-600 dark:text-sky-400" />
              <span className="text-xs font-bold text-slate-900 dark:text-zinc-100">
                Add Custom Client Question
              </span>
            </div>

            <button
              type="button"
              onClick={() => setManualMode((v) => !v)}
              className="text-[11px] font-semibold text-sky-600 dark:text-sky-400 hover:underline cursor-pointer"
            >
              {manualMode ? "Switch to AI Answer" : "Write answer manually"}
            </button>
          </div>

          <form
            onSubmit={manualMode ? handleSaveManualQuestion : handleGenerateAIAnswer}
            className="space-y-3"
          >
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5">
              <div className="sm:col-span-8">
                <input
                  type="text"
                  value={customQuestion}
                  onChange={(e) => setCustomQuestion(e.target.value)}
                  placeholder="Enter client question or objection (e.g. Should I invest in PMS or Mutual Funds for ₹75 Lakhs?)..."
                  className="w-full px-3.5 py-2 rounded-md bg-slate-50 dark:bg-[#09090B] border border-slate-300 dark:border-white/[0.12] text-xs sm:text-sm text-slate-900 dark:text-zinc-100 focus:outline-none focus:border-sky-500"
                />
              </div>

              <div className="sm:col-span-4">
                <select
                  value={customCategory}
                  onChange={(e) => setCustomCategory(e.target.value)}
                  className="w-full px-3 py-2 rounded-md bg-slate-50 dark:bg-[#09090B] border border-slate-300 dark:border-white/[0.12] text-xs sm:text-sm font-medium text-slate-800 dark:text-zinc-200 focus:outline-none focus:border-sky-500 cursor-pointer"
                >
                  <option value="Custom">Category: Custom</option>
                  {presetCategories.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {!manualMode ? (
              <div className="flex flex-col sm:flex-row gap-2.5">
                <input
                  type="text"
                  value={customContext}
                  onChange={(e) => setCustomContext(e.target.value)}
                  placeholder="Optional client context (e.g. 52 yrs old, 30% tax slab, needs monthly income)..."
                  className="flex-1 px-3.5 py-2 rounded-md bg-slate-50 dark:bg-[#09090B] border border-slate-200 dark:border-white/[0.1] text-xs text-slate-900 dark:text-zinc-100 focus:outline-none focus:border-sky-500"
                />

                <button
                  type="submit"
                  disabled={isGeneratingAI || customQuestion.trim().length < 5}
                  className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-md bg-sky-600 hover:bg-sky-700 dark:bg-sky-500 dark:hover:bg-sky-600 text-white text-xs font-semibold transition-colors disabled:opacity-50 cursor-pointer shrink-0 whitespace-nowrap"
                >
                  {isGeneratingAI ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      <span>Generating EN/HI/GU...</span>
                    </>
                  ) : (
                    <>
                      <Wand2 className="w-3.5 h-3.5" />
                      <span>AI Answer</span>
                    </>
                  )}
                </button>
              </div>
            ) : (
              <div className="space-y-2.5">
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-2.5">
                  <textarea
                    rows={2}
                    value={manualReframe}
                    onChange={(e) => setManualReframe(e.target.value)}
                    placeholder="1. How to Reframe It..."
                    className="w-full p-2.5 rounded-md bg-slate-50 dark:bg-[#09090B] border border-slate-200 dark:border-white/[0.1] text-xs text-slate-900 dark:text-zinc-100 focus:outline-none focus:border-sky-500 resize-y"
                  />
                  <textarea
                    rows={2}
                    value={manualMath}
                    onChange={(e) => setManualMath(e.target.value)}
                    placeholder="2. The Numbers & Reality (Optional)..."
                    className="w-full p-2.5 rounded-md bg-slate-50 dark:bg-[#09090B] border border-slate-200 dark:border-white/[0.1] text-xs text-slate-900 dark:text-zinc-100 focus:outline-none focus:border-sky-500 resize-y"
                  />
                  <textarea
                    rows={2}
                    value={manualAction}
                    onChange={(e) => setManualAction(e.target.value)}
                    placeholder="3. Recommended Next Step..."
                    className="w-full p-2.5 rounded-md bg-slate-50 dark:bg-[#09090B] border border-slate-200 dark:border-white/[0.1] text-xs text-slate-900 dark:text-zinc-100 focus:outline-none focus:border-sky-500 resize-y"
                  />
                </div>
                <div className="flex justify-end">
                  <button
                    type="submit"
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md bg-sky-600 hover:bg-sky-700 text-white text-xs font-semibold transition-colors cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Save Question</span>
                  </button>
                </div>
              </div>
            )}
          </form>
        </div>
      )}

      {/* Accordion Ledger (No Outer Box on Mobile, Framed Container on sm+) */}
      <div className="bg-transparent sm:bg-white dark:sm:bg-[#16161A] border-y sm:border border-slate-200 dark:border-white/[0.09] sm:dark:shadow-[inset_0_1px_0_0_rgba(255,255,255,0.06)] rounded-none sm:rounded-md divide-y divide-slate-200/80 dark:divide-white/[0.06] overflow-hidden">
        {filteredObjections.map((item, index) => {
          const isOpen = !!openIds[item.id];

          return (
            <div key={item.id} className="transition-colors">
              {/* Accordion Header: Question Only */}
              <button
                type="button"
                aria-expanded={isOpen}
                onClick={() => toggleAccordion(item.id)}
                className={`w-full px-1 sm:px-5 py-4 text-left flex items-center justify-between gap-3 sm:gap-4 transition-colors cursor-pointer ${
                  isOpen
                    ? "bg-sky-50/70 dark:bg-sky-400/[0.06]"
                    : "hover:bg-slate-50/80 dark:hover:bg-white/[0.03]"
                }`}
              >
                <div className="flex flex-wrap sm:flex-nowrap items-center gap-2 sm:gap-3 min-w-0">
                  <span className="text-xs font-bold tabular-nums text-slate-400 dark:text-zinc-500 shrink-0">
                    {String(index + 1).padStart(2, "0")}.
                  </span>

                  <span className="px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider bg-sky-50 dark:bg-sky-400/[0.08] text-sky-700 dark:text-sky-300 rounded border border-sky-200/70 dark:border-sky-400/35 shrink-0">
                    {item.category}
                  </span>

                  {item.isCustom && (
                    <span className="px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wider bg-emerald-50 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 rounded border border-emerald-200/80 dark:border-emerald-500/25 shrink-0">
                      {item.isAI ? "AI" : "Custom"}
                    </span>
                  )}

                  <span className="text-xs sm:text-sm font-bold text-slate-900 dark:text-zinc-100 leading-snug">
                    {getText(item.objection)}
                  </span>
                </div>

                <ChevronDown
                  className={`w-4 h-4 text-slate-400 dark:text-zinc-400 shrink-0 transition-transform duration-200 ${
                    isOpen ? "rotate-180 text-sky-600 dark:text-sky-400" : ""
                  }`}
                />
              </button>

              {/* Accordion Body: 3-Part Structured Advisory Walkthrough */}
              {isOpen && (
                <div className="px-1 sm:px-6 pb-5 sm:pb-6 pt-3 bg-transparent sm:bg-slate-50/50 dark:sm:bg-[#111115] space-y-3.5 sm:space-y-4 border-t border-slate-100 dark:border-white/[0.05]">
                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-3 sm:gap-3.5">
                    {/* 1. Reframe */}
                    <div className="p-3.5 sm:p-4 rounded-md bg-white dark:bg-[#09090B] border border-slate-200 dark:border-white/[0.08] space-y-1.5">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-sky-600 dark:text-sky-400 block">
                        1. How to Reframe It
                      </span>
                      <p className="text-xs sm:text-[13px] text-slate-700 dark:text-zinc-200 leading-relaxed">
                        {getText(item.reframe)}
                      </p>
                    </div>

                    {/* 2. Real-World Math */}
                    <div className="p-3.5 sm:p-4 rounded-md bg-white dark:bg-[#09090B] border border-slate-200 dark:border-white/[0.08] space-y-1.5">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400 block">
                        2. The Numbers & Reality
                      </span>
                      <p className="text-xs sm:text-[13px] text-slate-700 dark:text-zinc-200 leading-relaxed">
                        {getText(item.mathExample)}
                      </p>
                    </div>

                    {/* 3. Actionable Next Step */}
                    <div className="p-3.5 sm:p-4 rounded-md bg-white dark:bg-[#09090B] border border-slate-200 dark:border-white/[0.08] space-y-1.5">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400 block">
                        3. Recommended Next Step
                      </span>
                      <p className="text-xs sm:text-[13px] text-slate-700 dark:text-zinc-200 leading-relaxed">
                        {getText(item.actionStep)}
                      </p>
                    </div>
                  </div>

                  {/* Dispatch Row */}
                  <div className="flex flex-wrap items-center justify-end gap-2 pt-1">
                    {item.isCustom && (
                      <button
                        type="button"
                        onClick={(e) => handleDeleteCustom(e, item.id)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-white hover:bg-rose-50 dark:bg-[#1D1D23] dark:hover:bg-rose-500/10 text-rose-600 dark:text-rose-400 border border-slate-200 dark:border-white/[0.09] text-xs font-semibold transition-colors cursor-pointer mr-auto"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Delete</span>
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={(e) => handleCopyReply(e, item)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-white hover:bg-slate-100 dark:bg-[#1D1D23] dark:hover:bg-[#24242C] text-slate-700 dark:text-zinc-200 border border-slate-300 dark:border-white/[0.09] text-xs font-semibold transition-colors cursor-pointer"
                    >
                      {copiedId === item.id ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-emerald-500" />
                          <span>Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400" />
                          <span>Copy Full Explanation</span>
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={(e) => handleSendWhatsapp(e, item)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-md bg-sky-600 hover:bg-sky-700 dark:bg-sky-500 dark:hover:bg-sky-600 text-white text-xs font-semibold transition-colors cursor-pointer"
                    >
                      <Send className="w-3.5 h-3.5" />
                      <span>Send Explanation on WhatsApp</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          );
        })}

        {filteredObjections.length === 0 && (
          <div className="p-8 text-center space-y-3">
            <p className="text-xs text-slate-500 dark:text-zinc-400">
              No matching objections found.
            </p>
            {searchQuery.trim().length >= 5 && (
              <button
                type="button"
                onClick={openComposerWithSearch}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md bg-sky-600 hover:bg-sky-700 text-white text-xs font-semibold transition-colors cursor-pointer"
              >
                <Wand2 className="w-3.5 h-3.5" />
                <span>Ask AI to Answer “{searchQuery.trim()}”</span>
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default ObjectionPlaybook;
