import React, { useState, useEffect, useCallback, useMemo } from "react";
import {
  Plus,
  Search,
  Wand2,
  Loader2,
  Save,
  Send,
  ArrowLeft,
  Edit3,
  Trash2,
  ExternalLink,
  Copy,
  Check,
  Eye,
  BookOpen,
  ChevronDown,
  BarChart3,
  MessageSquare,
  Settings2
} from "lucide-react";
import { toast } from "sonner";
import { useApi } from "../../../../../shared/hooks/useApi";

const BLOG_CATEGORIES = [
  "Wealth Strategy",
  "SIP & Compounding",
  "Retirement & SWP",
  "Tax & Inflation",
  "Goal Planning",
  "Market Discipline"
];

const THEME_ACCENTS = [
  { id: "emerald", label: "Emerald", swatch: "bg-emerald-500" },
  { id: "sky", label: "Sky Blue", swatch: "bg-sky-500" },
  { id: "amber", label: "Amber Gold", swatch: "bg-amber-500" },
  { id: "indigo", label: "Indigo", swatch: "bg-indigo-500" }
];

const createEmptyLocalized = () => ({
  title: "",
  subtitle: "",
  readTime: "4 min read",
  keyTakeaways: ["", "", ""],
  comparisonCallout: {
    heading: "",
    leftLabel: "",
    leftValue: "",
    rightLabel: "",
    rightValue: "",
    highlightNote: ""
  },
  body: "",
  whatsappShareText: ""
});

const createEmptyDraft = () => ({
  _id: null,
  slug: "",
  category: "Wealth Strategy",
  tagsInput: "SIP, Wealth Creation",
  themeAccent: "emerald",
  status: "DRAFT",
  featured: false,
  content: {
    en: createEmptyLocalized(),
    hi: createEmptyLocalized(),
    gu: createEmptyLocalized()
  }
});

const BlogManager = ({ lang = "en" }) => {
  const { request } = useApi();

  // Mode: 'list' | 'editor'
  const [mode, setMode] = useState("list");
  const [blogs, setBlogs] = useState([]);
  const [loadingList, setLoadingList] = useState(true);

  // List filters
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [copiedId, setCopiedId] = useState(null);

  // Editor state
  const [form, setForm] = useState(createEmptyDraft);
  const [isSaving, setIsSaving] = useState(false);

  // Collapsible optional sections in Editor
  const [openSections, setOpenSections] = useState({
    comparison: false,
    whatsapp: false,
    settings: false
  });

  // AI Draft Generator bar state
  const [aiTopic, setAiTopic] = useState("");
  const [aiNotes, setAiNotes] = useState("");
  const [showAiNotes, setShowAiNotes] = useState(false);
  const [isGeneratingAi, setIsGeneratingAi] = useState(false);

  const fetchBlogs = useCallback(async () => {
    setLoadingList(true);
    try {
      const res = await request("/blogs", "GET");
      const list = Array.isArray(res?.data) ? res.data : [];
      setBlogs(list);
    } catch (err) {
      toast.error(err?.message || "Failed to load articles");
    } finally {
      setLoadingList(false);
    }
  }, [request]);

  useEffect(() => {
    fetchBlogs();
  }, [fetchBlogs]);

  const filteredBlogs = useMemo(() => {
    return blogs.filter((b) => {
      if (statusFilter !== "ALL" && b.status !== statusFilter) return false;
      if (!searchQuery.trim()) return true;
      const q = searchQuery.toLowerCase();
      return (
        b.content?.en?.title?.toLowerCase().includes(q) ||
        b.content?.hi?.title?.toLowerCase().includes(q) ||
        b.content?.gu?.title?.toLowerCase().includes(q) ||
        b.category?.toLowerCase().includes(q) ||
        b.slug?.toLowerCase().includes(q)
      );
    });
  }, [blogs, statusFilter, searchQuery]);

  const toggleSection = (key) => {
    setOpenSections((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const handleNewArticle = () => {
    setForm(createEmptyDraft());
    setAiTopic("");
    setAiNotes("");
    setShowAiNotes(false);
    setOpenSections({ comparison: false, whatsapp: false, settings: false });
    setMode("editor");
  };

  const handleEditArticle = (blog) => {
    const mergeLocale = (loc) => ({
      ...createEmptyLocalized(),
      ...(blog.content?.[loc] || {}),
      keyTakeaways: [
        blog.content?.[loc]?.keyTakeaways?.[0] || "",
        blog.content?.[loc]?.keyTakeaways?.[1] || "",
        blog.content?.[loc]?.keyTakeaways?.[2] || ""
      ],
      comparisonCallout: {
        ...createEmptyLocalized().comparisonCallout,
        ...(blog.content?.[loc]?.comparisonCallout || {})
      }
    });

    setForm({
      _id: blog._id,
      slug: blog.slug || "",
      category: blog.category || "Wealth Strategy",
      tagsInput: Array.isArray(blog.tags) ? blog.tags.join(", ") : "",
      themeAccent: blog.themeAccent || "emerald",
      status: blog.status || "DRAFT",
      featured: Boolean(blog.featured),
      content: {
        en: mergeLocale("en"),
        hi: mergeLocale("hi"),
        gu: mergeLocale("gu")
      }
    });
    setOpenSections({
      comparison: Boolean(blog.content?.en?.comparisonCallout?.heading),
      whatsapp: Boolean(blog.content?.en?.whatsappShareText),
      settings: false
    });
    setMode("editor");
  };

  const updateLocaleField = (field, value) => {
    setForm((prev) => ({
      ...prev,
      content: {
        ...prev.content,
        [lang]: {
          ...prev.content[lang],
          [field]: value
        }
      }
    }));
  };

  const updateTakeaway = (idx, value) => {
    setForm((prev) => {
      const next = [...(prev.content[lang]?.keyTakeaways || ["", "", ""])];
      next[idx] = value;
      return {
        ...prev,
        content: {
          ...prev.content,
          [lang]: {
            ...prev.content[lang],
            keyTakeaways: next
          }
        }
      };
    });
  };

  const updateComparisonField = (field, value) => {
    setForm((prev) => ({
      ...prev,
      content: {
        ...prev.content,
        [lang]: {
          ...prev.content[lang],
          comparisonCallout: {
            ...(prev.content[lang]?.comparisonCallout || {}),
            [field]: value
          }
        }
      }
    }));
  };

  const handleGenerateAiDraft = async () => {
    if (!aiTopic.trim() && !aiNotes.trim()) {
      toast.error("Enter a topic or paste reference notes first.");
      return;
    }

    setIsGeneratingAi(true);
    try {
      const res = await request("/blogs/ai-draft", "POST", {
        topic: aiTopic.trim(),
        suppliedData: aiNotes.trim(),
        category: form.category,
        frontendOrigin: window.location.origin
      });

      const data = res?.data;
      if (data && (data.en || data.hi || data.gu)) {
        const mapLoc = (loc) => ({
          ...createEmptyLocalized(),
          ...(data[loc] || {}),
          keyTakeaways: [
            data[loc]?.keyTakeaways?.[0] || "",
            data[loc]?.keyTakeaways?.[1] || "",
            data[loc]?.keyTakeaways?.[2] || ""
          ],
          comparisonCallout: {
            ...createEmptyLocalized().comparisonCallout,
            ...(data[loc]?.comparisonCallout || {})
          }
        });

        setForm((prev) => ({
          ...prev,
          slug: data.slug || prev.slug,
          category: data.category || prev.category,
          tagsInput: Array.isArray(data.tags)
            ? data.tags.join(", ")
            : prev.tagsInput,
          content: {
            en: mapLoc("en"),
            hi: mapLoc("hi"),
            gu: mapLoc("gu")
          }
        }));
        toast.success("Article generated in EN, HI & GU!");
      } else {
        toast.error(res?.message || "Failed to generate draft");
      }
    } catch (err) {
      toast.error(err?.message || "AI generation failed");
    } finally {
      setIsGeneratingAi(false);
    }
  };

  const handleSaveBlog = async (targetStatus) => {
    const enTitle = form.content.en.title?.trim();
    const activeTitle = form.content[lang]?.title?.trim();

    if (!enTitle && !activeTitle) {
      toast.error("Please enter an article title before saving.");
      return;
    }

    setIsSaving(true);
    try {
      const cleanLocale = (locObj) => ({
        ...locObj,
        keyTakeaways: (locObj.keyTakeaways || []).filter((t) => t && t.trim())
      });

      const payload = {
        slug: form.slug.trim() || undefined,
        category: form.category,
        tags: form.tagsInput
          .split(",")
          .map((t) => t.trim())
          .filter(Boolean),
        themeAccent: form.themeAccent,
        status: targetStatus || form.status,
        featured: form.featured,
        content: {
          en: cleanLocale(form.content.en),
          hi: cleanLocale(form.content.hi),
          gu: cleanLocale(form.content.gu)
        }
      };

      const res = form._id
        ? await request(`/blogs/${form._id}`, "PUT", payload)
        : await request("/blogs", "POST", payload);

      if (res?.success) {
        toast.success(
          targetStatus === "PUBLISHED"
            ? "Article published to public blogs!"
            : "Draft saved!"
        );
        await fetchBlogs();
        setMode("list");
      } else {
        toast.error(res?.message || "Failed to save article");
      }
    } catch (err) {
      toast.error(err?.message || "Save failed");
    } finally {
      setIsSaving(false);
    }
  };

  const handleQuickToggleStatus = async (blog) => {
    const nextStatus = blog.status === "PUBLISHED" ? "DRAFT" : "PUBLISHED";
    try {
      const res = await request(`/blogs/${blog._id}`, "PUT", {
        status: nextStatus
      });
      if (res?.success) {
        toast.success(
          nextStatus === "PUBLISHED" ? "Article published!" : "Moved to drafts"
        );
        fetchBlogs();
      }
    } catch {
      toast.error("Status update failed");
    }
  };

  const handleDeleteBlog = async (blog) => {
    if (!window.confirm(`Delete "${blog.content?.en?.title || blog.slug}"?`)) {
      return;
    }
    try {
      const res = await request(`/blogs/${blog._id}`, "DELETE");
      if (res?.success) {
        toast.success("Article deleted");
        fetchBlogs();
      }
    } catch {
      toast.error("Failed to delete article");
    }
  };

  const handleCopyPublicUrl = async (blog) => {
    const url = `${window.location.origin}/blogs/${blog.slug}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopiedId(blog._id);
      toast.success("Public article link copied");
      setTimeout(() => setCopiedId(null), 2000);
    } catch {
      toast.error("Failed to copy link");
    }
  };

  const handleShareWhatsapp = (blog) => {
    const loc = blog.content?.[lang] || blog.content?.en || {};
    const url = `${window.location.origin}/blogs/${blog.slug}`;
    const text =
      loc.whatsappShareText?.trim() ||
      `*${loc.title || "Wealth Insight"}*\n\n${loc.subtitle || ""}\n\nRead full guide: ${url}\n\n_— Dalal Investment | Uday Ashokbhai Dalal (ARN-6217)_`;
    window.open(
      `https://wa.me/?text=${encodeURIComponent(text)}`,
      "_blank",
      "noopener,noreferrer"
    );
  };

  const activeLocale = form.content[lang] || form.content.en;

  /* =========================================================================
   * VIEW 1: CLEAN EDITORIAL LEDGER (INSPIRED BY OBJECTION PLAYBOOK)
   * ========================================================================= */
  if (mode === "list") {
    return (
      <div className="space-y-4 w-full min-w-0">
        {/* Search, Status Filter & Actions Bar */}
        <div className="bg-transparent sm:bg-white dark:sm:bg-[#16161A] border-0 sm:border sm:border-slate-200 dark:sm:border-white/[0.09] sm:dark:shadow-[inset_0_1px_0_0_rgba(255,255,255,0.06)] rounded-none sm:rounded-md p-0 sm:p-4 space-y-3">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-2.5 sm:gap-3">
            <div className="relative flex-1 md:max-w-md min-w-0">
              <Search className="w-4 h-4 text-sky-600 dark:text-sky-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search articles by title or topic..."
                className="w-full pl-9 pr-3.5 py-2.5 sm:py-2 rounded-md bg-white sm:bg-slate-50 dark:bg-[#09090B] border border-slate-300 dark:border-white/[0.12] text-xs sm:text-sm text-slate-900 dark:text-zinc-100 focus:outline-none focus:border-sky-500"
              />
            </div>

            <div className="flex flex-wrap items-center justify-between md:justify-end gap-2">
              <a
                href="/blogs"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-2 sm:py-1.5 rounded-md bg-white sm:bg-slate-50 hover:bg-sky-50/70 dark:bg-[#1D1D23] dark:hover:bg-[#24242C] text-slate-700 dark:text-zinc-200 border border-slate-200 dark:border-white/[0.09] text-xs font-semibold transition-colors"
              >
                <span>Open Public Blogs</span>
                <ExternalLink className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400" />
              </a>

              <button
                type="button"
                onClick={handleNewArticle}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 sm:py-1.5 rounded-md bg-sky-600 hover:bg-sky-700 dark:bg-sky-500 dark:hover:bg-sky-600 text-white text-xs font-semibold transition-colors cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add New Article</span>
              </button>
            </div>
          </div>

          {/* Status Filter Pills */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
            {[
              { id: "ALL", label: `All (${blogs.length})` },
              {
                id: "PUBLISHED",
                label: `Published (${
                  blogs.filter((b) => b.status === "PUBLISHED").length
                })`
              },
              {
                id: "DRAFT",
                label: `Drafts (${
                  blogs.filter((b) => b.status === "DRAFT").length
                })`
              }
            ].map((tab) => {
              const isSelected = statusFilter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setStatusFilter(tab.id)}
                  className={`px-3 py-1.5 sm:px-2.5 sm:py-1 rounded text-[11px] font-semibold shrink-0 transition-colors cursor-pointer ${
                    isSelected
                      ? "bg-sky-600 text-white"
                      : "bg-white sm:bg-slate-100 dark:bg-[#09090B] text-slate-600 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-zinc-100 border border-slate-200/80 sm:border-transparent dark:border-white/[0.06]"
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Clean Ledger Rows */}
        {loadingList ? (
          <div className="bg-white dark:bg-[#16161A] border border-slate-200 dark:border-white/[0.09] rounded-md p-12 flex items-center justify-center">
            <Loader2 className="w-5 h-5 animate-spin text-sky-600 dark:text-sky-400" />
          </div>
        ) : filteredBlogs.length === 0 ? (
          <div className="bg-white dark:bg-[#16161A] border border-slate-200 dark:border-white/[0.09] rounded-md p-10 text-center space-y-3">
            <BookOpen className="w-6 h-6 text-sky-600 dark:text-sky-400 mx-auto" />
            <h3 className="text-sm font-bold text-slate-900 dark:text-zinc-100">
              No articles yet
            </h3>
            <p className="text-xs text-slate-500 dark:text-zinc-400 max-w-md mx-auto">
              Create your first investor education article in English, Hindi,
              and Gujarati to share alongside your Creative Studio posts.
            </p>
            <button
              type="button"
              onClick={handleNewArticle}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md bg-sky-600 hover:bg-sky-700 text-white text-xs font-semibold cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add New Article</span>
            </button>
          </div>
        ) : (
          <div className="bg-transparent sm:bg-white dark:sm:bg-[#16161A] border-y sm:border border-slate-200 dark:border-white/[0.09] sm:dark:shadow-[inset_0_1px_0_0_rgba(255,255,255,0.06)] rounded-none sm:rounded-md divide-y divide-slate-200/80 dark:divide-white/[0.06] overflow-hidden">
            {filteredBlogs.map((blog, index) => {
              const loc = blog.content?.[lang] || blog.content?.en || {};
              const isPublished = blog.status === "PUBLISHED";

              return (
                <div
                  key={blog._id}
                  className="px-1 sm:px-5 py-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3 sm:gap-4 hover:bg-slate-50/70 dark:hover:bg-white/[0.02] transition-colors"
                >
                  {/* Left: Number + Title + Metadata */}
                  <div className="space-y-1.5 min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xs font-bold tabular-nums text-slate-400 dark:text-zinc-500">
                        {String(index + 1).padStart(2, "0")}.
                      </span>

                      <span className="px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider bg-sky-50 dark:bg-sky-400/[0.08] text-sky-700 dark:text-sky-300 rounded border border-sky-200/70 dark:border-sky-400/35">
                        {blog.category}
                      </span>

                      <span
                        className={`px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider rounded border ${
                          isPublished
                            ? "bg-emerald-50 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-500/30"
                            : "bg-amber-50 dark:bg-amber-500/10 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-500/30"
                        }`}
                      >
                        {blog.status}
                      </span>

                      <span className="inline-flex items-center gap-1 text-[11px] text-slate-400 tabular-nums">
                        <Eye className="w-3 h-3" />
                        <span>{blog.views || 0}</span>
                      </span>
                    </div>

                    <h3 className="text-xs sm:text-sm font-bold text-slate-900 dark:text-zinc-100 leading-snug">
                      {loc.title || blog.content?.en?.title || "Untitled Article"}
                    </h3>

                    {loc.subtitle && (
                      <p className="text-xs text-slate-500 dark:text-zinc-400 line-clamp-1">
                        {loc.subtitle}
                      </p>
                    )}
                  </div>

                  {/* Right: Clean Row Actions */}
                  <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => handleEditArticle(blog)}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md bg-white sm:bg-slate-100 hover:bg-slate-200/80 dark:bg-[#1D1D23] dark:hover:bg-[#24242C] text-slate-700 dark:text-zinc-200 border border-slate-200 sm:border-transparent dark:border-white/[0.08] text-xs font-semibold transition-colors cursor-pointer"
                    >
                      <Edit3 className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400" />
                      <span>Edit</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleQuickToggleStatus(blog)}
                      className="px-2.5 py-1.5 rounded-md bg-white dark:bg-[#1D1D23] border border-slate-200 dark:border-white/[0.09] text-xs font-semibold text-slate-600 dark:text-zinc-300 hover:border-sky-400 cursor-pointer"
                    >
                      {isPublished ? "Unpublish" : "Publish"}
                    </button>

                    {isPublished && (
                      <>
                        <button
                          type="button"
                          onClick={() => handleCopyPublicUrl(blog)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md bg-white dark:bg-[#1D1D23] border border-slate-200 dark:border-white/[0.09] text-xs font-semibold text-slate-700 dark:text-zinc-200 hover:border-sky-400 cursor-pointer"
                        >
                          {copiedId === blog._id ? (
                            <Check className="w-3.5 h-3.5 text-emerald-500" />
                          ) : (
                            <Copy className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400" />
                          )}
                          <span>Copy Link</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => handleShareWhatsapp(blog)}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-md bg-sky-600 hover:bg-sky-700 dark:bg-sky-500 dark:hover:bg-sky-600 text-white text-xs font-semibold cursor-pointer"
                        >
                          <Send className="w-3 h-3" />
                          <span>WhatsApp</span>
                        </button>

                        <a
                          href={`/blogs/${blog.slug}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="p-1.5 rounded-md bg-white dark:bg-[#1D1D23] border border-slate-200 dark:border-white/[0.09] text-slate-600 dark:text-zinc-300 hover:border-sky-400"
                          title="Open Public Article"
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                      </>
                    )}

                    <button
                      type="button"
                      onClick={() => handleDeleteBlog(blog)}
                      className="p-1.5 rounded-md text-slate-400 hover:text-rose-500 hover:bg-rose-500/10 cursor-pointer"
                      title="Delete Article"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    );
  }

  /* =========================================================================
   * VIEW 2: STREAMLINED, STEP-BY-STEP ARTICLE EDITOR (ZERO WIDGET CLUTTER)
   * ========================================================================= */
  return (
    <div className="space-y-4 w-full min-w-0 max-w-4xl">
      {/* Top Navigation & Save Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2.5 pb-2">
        <button
          type="button"
          onClick={() => setMode("list")}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 dark:text-zinc-300 hover:text-sky-600 dark:hover:text-sky-400 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Articles</span>
        </button>

        <div className="flex flex-wrap items-center gap-2">
          <span className="text-[11px] font-semibold text-slate-500 dark:text-zinc-400 mr-1">
            Editing Language:{" "}
            <strong className="text-sky-600 dark:text-sky-400">
              {lang.toUpperCase()}
            </strong>
          </span>

          <button
            type="button"
            disabled={isSaving}
            onClick={() => handleSaveBlog("DRAFT")}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-white hover:bg-slate-100 dark:bg-[#1D1D23] dark:hover:bg-[#24242C] text-slate-700 dark:text-zinc-200 border border-slate-300 dark:border-white/[0.09] text-xs font-semibold transition-colors cursor-pointer disabled:opacity-50"
          >
            <Save className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400" />
            <span>Save Draft</span>
          </button>

          <button
            type="button"
            disabled={isSaving}
            onClick={() => handleSaveBlog("PUBLISHED")}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-md bg-sky-600 hover:bg-sky-700 dark:bg-sky-500 dark:hover:bg-sky-600 text-white text-xs font-semibold transition-colors cursor-pointer disabled:opacity-50"
          >
            {isSaving ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Send className="w-3.5 h-3.5" />
            )}
            <span>Publish Article</span>
          </button>
        </div>
      </div>

      {/* Main Single-Column Editorial Sheet */}
      <div className="bg-transparent sm:bg-white dark:sm:bg-[#16161A] border-y sm:border border-slate-200 dark:border-white/[0.09] sm:dark:shadow-[inset_0_1px_0_0_rgba(255,255,255,0.06)] rounded-none sm:rounded-md divide-y divide-slate-200/80 dark:divide-white/[0.06]">
        {/* SECTION 1: QUICK AI ASSISTANT */}
        <div className="p-2 sm:p-5 bg-sky-50/40 dark:bg-sky-400/[0.03] space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-sky-700 dark:text-sky-300">
              Step 1 · Auto-Write With AI (Generates EN, HI & GU)
            </span>
            <button
              type="button"
              onClick={() => setShowAiNotes((p) => !p)}
              className="text-xs font-semibold text-sky-600 dark:text-sky-400 hover:underline cursor-pointer"
            >
              {showAiNotes ? "Hide Notes" : "+ Add Reference Data"}
            </button>
          </div>

          <div className="flex flex-col sm:flex-row gap-2">
            <input
              type="text"
              value={aiTopic}
              onChange={(e) => setAiTopic(e.target.value)}
              placeholder="Enter topic (e.g. Why a 10% Step-Up SIP doubles long-term wealth)..."
              className="flex-1 px-3 py-2 rounded-md bg-white dark:bg-[#09090B] border border-slate-300 dark:border-white/[0.12] text-xs sm:text-sm text-slate-900 dark:text-zinc-100 focus:outline-none focus:border-sky-500"
            />

            <button
              type="button"
              disabled={isGeneratingAi}
              onClick={handleGenerateAiDraft}
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-md bg-sky-600 hover:bg-sky-700 dark:bg-sky-500 dark:hover:bg-sky-600 text-white text-xs font-semibold transition-colors cursor-pointer disabled:opacity-50 shrink-0"
            >
              {isGeneratingAi ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  <span>Writing...</span>
                </>
              ) : (
                <>
                  <Wand2 className="w-3.5 h-3.5" />
                  <span>Write Article</span>
                </>
              )}
            </button>
          </div>

          {showAiNotes && (
            <textarea
              rows={2}
              value={aiNotes}
              onChange={(e) => setAiNotes(e.target.value)}
              placeholder="Paste any specific numbers, tax facts, or notes you want included..."
              className="w-full p-2.5 rounded-md bg-white dark:bg-[#09090B] border border-slate-300 dark:border-white/[0.12] text-xs text-slate-900 dark:text-zinc-100 focus:outline-none focus:border-sky-500"
            />
          )}
        </div>

        {/* SECTION 2: CORE ARTICLE CONTENT */}
        <div className="p-2 sm:p-5 space-y-4">
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-zinc-400 block">
            Step 2 · Article Content ({lang.toUpperCase()})
          </span>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="sm:col-span-2">
              <label className="text-xs font-semibold text-slate-700 dark:text-zinc-300 block mb-1">
                Headline
              </label>
              <input
                type="text"
                value={activeLocale.title || ""}
                onChange={(e) => updateLocaleField("title", e.target.value)}
                placeholder="e.g. How a 10% Annual Step-Up Doubles Your SIP Wealth"
                className="w-full px-3 py-2 rounded-md bg-white sm:bg-slate-50 dark:bg-[#09090B] border border-slate-300 dark:border-white/[0.12] text-xs sm:text-sm font-semibold text-slate-900 dark:text-zinc-100 focus:outline-none focus:border-sky-500"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-700 dark:text-zinc-300 block mb-1">
                Category
              </label>
              <select
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                className="w-full px-3 py-2 rounded-md bg-white sm:bg-slate-50 dark:bg-[#09090B] border border-slate-300 dark:border-white/[0.12] text-xs sm:text-sm font-medium text-slate-900 dark:text-zinc-100 focus:outline-none focus:border-sky-500"
              >
                {BLOG_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-700 dark:text-zinc-300 block mb-1">
              Short Summary
            </label>
            <input
              type="text"
              value={activeLocale.subtitle || ""}
              onChange={(e) => updateLocaleField("subtitle", e.target.value)}
              placeholder="A 1-sentence overview shown on the blog card..."
              className="w-full px-3 py-2 rounded-md bg-white sm:bg-slate-50 dark:bg-[#09090B] border border-slate-300 dark:border-white/[0.12] text-xs sm:text-sm text-slate-900 dark:text-zinc-100 focus:outline-none focus:border-sky-500"
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="text-xs font-semibold text-slate-700 dark:text-zinc-300">
                Full Article Body
              </label>
              <span className="text-[11px] text-slate-400">
                Tip: Start a line with <code className="font-mono">## </code> for subheadings
              </span>
            </div>
            <textarea
              rows={12}
              value={activeLocale.body || ""}
              onChange={(e) => updateLocaleField("body", e.target.value)}
              placeholder="Write your article paragraphs here..."
              className="w-full p-3.5 rounded-md bg-white sm:bg-slate-50 dark:bg-[#09090B] border border-slate-300 dark:border-white/[0.12] text-xs sm:text-sm text-slate-900 dark:text-zinc-100 leading-relaxed focus:outline-none focus:border-sky-500 resize-y"
            />
          </div>

          {/* 3 Key Takeaways */}
          <div className="space-y-2 pt-1">
            <label className="text-xs font-semibold text-slate-700 dark:text-zinc-300 block">
              Key Takeaways (Shown in a highlight box at top of article)
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              {[0, 1, 2].map((idx) => (
                <input
                  key={idx}
                  type="text"
                  value={activeLocale.keyTakeaways?.[idx] || ""}
                  onChange={(e) => updateTakeaway(idx, e.target.value)}
                  placeholder={`Point ${idx + 1}`}
                  className="w-full px-3 py-2 rounded-md bg-white sm:bg-slate-50 dark:bg-[#09090B] border border-slate-200 dark:border-white/[0.1] text-xs text-slate-900 dark:text-zinc-100 focus:outline-none focus:border-sky-500"
                />
              ))}
            </div>
          </div>
        </div>

        {/* SECTION 3: COLLAPSIBLE OPTIONAL EXTRAS (ACCORDIONS) */}
        <div className="divide-y divide-slate-200/80 dark:divide-white/[0.06]">
          {/* Accordion A: Number Comparison Callout */}
          <div>
            <button
              type="button"
              onClick={() => toggleSection("comparison")}
              className="w-full px-2 sm:px-5 py-3.5 flex items-center justify-between text-left hover:bg-slate-50/70 dark:hover:bg-white/[0.02] cursor-pointer"
            >
              <div className="flex items-center gap-2">
                <BarChart3 className="w-4 h-4 text-sky-600 dark:text-sky-400" />
                <span className="text-xs font-bold text-slate-800 dark:text-zinc-200">
                  Optional: Before vs. After Number Box
                </span>
              </div>
              <ChevronDown
                className={`w-4 h-4 text-slate-400 transition-transform ${
                  openSections.comparison ? "rotate-180 text-sky-600" : ""
                }`}
              />
            </button>

            {openSections.comparison && (
              <div className="px-2 sm:px-5 pb-4 pt-1 space-y-2.5 bg-slate-50/40 dark:bg-[#111115]">
                <input
                  type="text"
                  value={activeLocale.comparisonCallout?.heading || ""}
                  onChange={(e) =>
                    updateComparisonField("heading", e.target.value)
                  }
                  placeholder="Comparison Title (e.g. 20-Year SIP Corpus @ 12%)"
                  className="w-full px-3 py-2 rounded-md bg-white dark:bg-[#09090B] border border-slate-200 dark:border-white/[0.1] text-xs"
                />
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={activeLocale.comparisonCallout?.leftLabel || ""}
                      onChange={(e) =>
                        updateComparisonField("leftLabel", e.target.value)
                      }
                      placeholder="Left Label (Flat SIP)"
                      className="flex-1 px-3 py-2 rounded-md bg-white dark:bg-[#09090B] border border-slate-200 dark:border-white/[0.1] text-xs"
                    />
                    <input
                      type="text"
                      value={activeLocale.comparisonCallout?.leftValue || ""}
                      onChange={(e) =>
                        updateComparisonField("leftValue", e.target.value)
                      }
                      placeholder="₹75.6 L"
                      className="w-28 px-3 py-2 rounded-md bg-white dark:bg-[#09090B] border border-slate-200 dark:border-white/[0.1] text-xs font-bold"
                    />
                  </div>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={activeLocale.comparisonCallout?.rightLabel || ""}
                      onChange={(e) =>
                        updateComparisonField("rightLabel", e.target.value)
                      }
                      placeholder="Right Label (Step-Up)"
                      className="flex-1 px-3 py-2 rounded-md bg-white dark:bg-[#09090B] border border-slate-200 dark:border-white/[0.1] text-xs"
                    />
                    <input
                      type="text"
                      value={activeLocale.comparisonCallout?.rightValue || ""}
                      onChange={(e) =>
                        updateComparisonField("rightValue", e.target.value)
                      }
                      placeholder="₹1.49 Cr"
                      className="w-28 px-3 py-2 rounded-md bg-white dark:bg-[#09090B] border border-slate-200 dark:border-white/[0.1] text-xs font-bold"
                    />
                  </div>
                </div>
                <input
                  type="text"
                  value={activeLocale.comparisonCallout?.highlightNote || ""}
                  onChange={(e) =>
                    updateComparisonField("highlightNote", e.target.value)
                  }
                  placeholder="Bottom highlight (e.g. +₹73.4 Lakhs extra wealth created)"
                  className="w-full px-3 py-2 rounded-md bg-white dark:bg-[#09090B] border border-slate-200 dark:border-white/[0.1] text-xs"
                />
              </div>
            )}
          </div>

          {/* Accordion B: WhatsApp Share Text */}
          <div>
            <button
              type="button"
              onClick={() => toggleSection("whatsapp")}
              className="w-full px-2 sm:px-5 py-3.5 flex items-center justify-between text-left hover:bg-slate-50/70 dark:hover:bg-white/[0.02] cursor-pointer"
            >
              <div className="flex items-center gap-2">
                <MessageSquare className="w-4 h-4 text-sky-600 dark:text-sky-400" />
                <span className="text-xs font-bold text-slate-800 dark:text-zinc-200">
                  Optional: Custom WhatsApp Share Message
                </span>
              </div>
              <ChevronDown
                className={`w-4 h-4 text-slate-400 transition-transform ${
                  openSections.whatsapp ? "rotate-180 text-sky-600" : ""
                }`}
              />
            </button>

            {openSections.whatsapp && (
              <div className="px-2 sm:px-5 pb-4 pt-1 bg-slate-50/40 dark:bg-[#111115]">
                <textarea
                  rows={4}
                  value={activeLocale.whatsappShareText || ""}
                  onChange={(e) =>
                    updateLocaleField("whatsappShareText", e.target.value)
                  }
                  placeholder="Custom WhatsApp teaser sent when you click Share..."
                  className="w-full p-3 rounded-md bg-white dark:bg-[#09090B] border border-slate-200 dark:border-white/[0.1] text-xs text-slate-800 dark:text-zinc-200 leading-relaxed focus:outline-none focus:border-sky-500"
                />
              </div>
            )}
          </div>

          {/* Accordion C: URL Slug, Theme Color & Pinning */}
          <div>
            <button
              type="button"
              onClick={() => toggleSection("settings")}
              className="w-full px-2 sm:px-5 py-3.5 flex items-center justify-between text-left hover:bg-slate-50/70 dark:hover:bg-white/[0.02] cursor-pointer"
            >
              <div className="flex items-center gap-2">
                <Settings2 className="w-4 h-4 text-sky-600 dark:text-sky-400" />
                <span className="text-xs font-bold text-slate-800 dark:text-zinc-200">
                  Optional: URL Slug, Read Time & Accent Color
                </span>
              </div>
              <ChevronDown
                className={`w-4 h-4 text-slate-400 transition-transform ${
                  openSections.settings ? "rotate-180 text-sky-600" : ""
                }`}
              />
            </button>

            {openSections.settings && (
              <div className="px-2 sm:px-5 pb-4 pt-1 space-y-3 bg-slate-50/40 dark:bg-[#111115]">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="text-[11px] font-semibold text-slate-600 dark:text-zinc-400 block mb-1">
                      URL Slug
                    </label>
                    <input
                      type="text"
                      value={form.slug}
                      onChange={(e) =>
                        setForm({ ...form, slug: e.target.value })
                      }
                      placeholder="auto-generated"
                      className="w-full px-3 py-1.5 rounded-md bg-white dark:bg-[#09090B] border border-slate-200 dark:border-white/[0.1] text-xs font-mono"
                    />
                  </div>

                  <div>
                    <label className="text-[11px] font-semibold text-slate-600 dark:text-zinc-400 block mb-1">
                      Read Time
                    </label>
                    <input
                      type="text"
                      value={activeLocale.readTime || ""}
                      onChange={(e) =>
                        updateLocaleField("readTime", e.target.value)
                      }
                      placeholder="4 min read"
                      className="w-full px-3 py-1.5 rounded-md bg-white dark:bg-[#09090B] border border-slate-200 dark:border-white/[0.1] text-xs"
                    />
                  </div>

                  <div>
                    <label className="text-[11px] font-semibold text-slate-600 dark:text-zinc-400 block mb-1">
                      Accent Color
                    </label>
                    <div className="flex flex-wrap gap-1.5">
                      {THEME_ACCENTS.map((t) => (
                        <button
                          key={t.id}
                          type="button"
                          onClick={() =>
                            setForm({ ...form, themeAccent: t.id })
                          }
                          className={`px-2 py-1 rounded border text-[11px] font-medium flex items-center gap-1.5 cursor-pointer ${
                            form.themeAccent === t.id
                              ? "bg-sky-50 dark:bg-sky-500/10 border-sky-600 text-slate-900 dark:text-white"
                              : "bg-white dark:bg-[#09090B] border-slate-200 dark:border-white/[0.08] text-slate-600 dark:text-zinc-400"
                          }`}
                        >
                          <span
                            className={`w-2 h-2 rounded-full ${t.swatch}`}
                          />
                          <span>{t.label}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.featured}
                    onChange={(e) =>
                      setForm({ ...form, featured: e.target.checked })
                    }
                    className="rounded border-slate-300 text-sky-600 focus:ring-sky-500"
                  />
                  <span className="text-xs font-medium text-slate-700 dark:text-zinc-300">
                    Pin as Featured Article on Public Blogs page
                  </span>
                </label>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default BlogManager;