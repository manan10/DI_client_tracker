import React, { useState, useEffect, useMemo, useRef } from "react";
import {
  Plus,
  Search,
  X,
  Check,
  Edit3,
  Trash2,
  ChevronRight,
  ArrowLeft,
} from "lucide-react";
import { useApi } from "../../../../shared/hooks/useApi";
import { toast } from "sonner";

const COLOR_PRESETS = [
  "#15803D",
  "#1C1917",
  "#0F766E",
  "#B45309",
  "#BE123C",
  "#4338CA",
];

const ExpenseCategories = () => {
  const { request, loading } = useApi();
  const [tree, setTree] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [activeParentId, setActiveParentId] = useState(null);
  const [isMobileDetail, setIsMobileDetail] = useState(false);

  // Category Modal State
  const [catModal, setCatModal] = useState(null); // { mode: 'create' | 'edit', target?: parent }
  const [catName, setCatName] = useState("");
  const [catColor, setCatColor] = useState(COLOR_PRESETS[0]);

  // Subcategory / Tag Inline States
  const [addingTag, setAddingTag] = useState(false);
  const [editingTagId, setEditingTagId] = useState(null);
  const [tagInput, setTagInput] = useState("");
  const newTagRef = useRef(null);

  const fetchCategories = async () => {
    const res = await request("/categories/tree", "GET");
    if (res?.success) {
      setTree(res.data || []);
      setActiveParentId((prev) =>
        !prev && res.data?.length > 0 ? res.data[0]._id : prev
      );
    }
  };

  useEffect(() => {
    fetchCategories();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (addingTag && newTagRef.current) {
      newTagRef.current.focus();
    }
  }, [addingTag]);

  const filteredTree = useMemo(() => {
    if (!searchTerm.trim()) return tree;
    const q = searchTerm.toLowerCase();
    return tree
      .map((parent) => {
        const parentMatch = parent.label.toLowerCase().includes(q);
        const matchingSubs = (parent.subCategories || []).filter((sub) =>
          sub.label.toLowerCase().includes(q)
        );
        if (parentMatch || matchingSubs.length > 0) {
          return {
            ...parent,
            subCategories: parentMatch ? parent.subCategories : matchingSubs,
          };
        }
        return null;
      })
      .filter(Boolean);
  }, [tree, searchTerm]);

  const activeParent = useMemo(() => {
    if (filteredTree.length === 0) return null;
    return (
      filteredTree.find((p) => p._id === activeParentId) || filteredTree[0]
    );
  }, [filteredTree, activeParentId]);

  const handleSaveCategory = async (e) => {
    e.preventDefault();
    if (!catName.trim()) return;
    const isCreate = catModal?.mode === "create";
    const res = await request(
      isCreate ? "/categories" : `/categories/${catModal.target._id}`,
      isCreate ? "POST" : "PUT",
      { label: catName.trim(), color: catColor }
    );
    if (res?.success) {
      await fetchCategories();
      toast.success(isCreate ? "Category created" : "Category updated");
      setCatModal(null);
      setCatName("");
    }
  };

  const handleDeleteCategory = async (parent) => {
    const res = await request(`/categories/${parent._id}`, "DELETE");
    if (res?.success) {
      if (activeParentId === parent._id) {
        setActiveParentId(null);
        setIsMobileDetail(false);
      }
      await fetchCategories();
      toast.success("Category deleted");
    }
  };

  const handleSaveTag = async (parentId) => {
    if (!tagInput.trim()) {
      setAddingTag(false);
      setEditingTagId(null);
      return;
    }
    const isEdit = Boolean(editingTagId);
    const res = await request(
      isEdit ? `/categories/sub/${editingTagId}` : `/categories/${parentId}/sub`,
      isEdit ? "PUT" : "POST",
      { label: tagInput.trim() }
    );
    if (res?.success) {
      await fetchCategories();
      toast.success(isEdit ? "Tag updated" : "Tag added");
      setAddingTag(false);
      setEditingTagId(null);
      setTagInput("");
    }
  };

  const handleDeleteTag = async (sub) => {
    const res = await request(`/categories/sub/${sub._id}`, "DELETE");
    if (res?.success) {
      await fetchCategories();
      toast.success("Tag removed");
    }
  };

  return (
    <div className="space-y-4">
      {/* Search + Add Category Bar */}
      <div className="flex items-center gap-2.5">
        <div className="flex-1 relative bg-[var(--exp-surface)] rounded-lg border border-[var(--exp-border)] focus-within:border-[var(--exp-accent)] flex items-center h-10">
          <Search
            size={15}
            className="text-[var(--exp-ink-muted)] ml-3 shrink-0"
          />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search categories or tags..."
            className="w-full bg-transparent px-2.5 text-xs font-medium text-[var(--exp-ink)] outline-none placeholder:text-[var(--exp-ink-muted)]"
          />
          {searchTerm && (
            <button
              type="button"
              onClick={() => setSearchTerm("")}
              className="p-1 mr-2 text-[var(--exp-ink-muted)] hover:text-[var(--exp-ink)] cursor-pointer"
            >
              <X size={13} />
            </button>
          )}
        </div>

        <button
          type="button"
          onClick={() => {
            setCatName("");
            setCatColor(COLOR_PRESETS[0]);
            setCatModal({ mode: "create" });
          }}
          className="h-10 px-3.5 rounded-lg bg-[var(--exp-ink)] text-[var(--exp-ink-inverse)] inline-flex items-center gap-1.5 text-xs font-semibold shrink-0 active:scale-[0.98] transition-transform cursor-pointer touch-manipulation"
        >
          <Plus size={14} strokeWidth={2.4} />
          <span>New Category</span>
        </button>
      </div>

      {/* Master-Detail Grid (Stacks cleanly on mobile) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left: Categories List */}
        <div
          className={`lg:col-span-5 ${
            isMobileDetail ? "hidden lg:block" : "block"
          }`}
        >
          <div className="rounded-xl bg-[var(--exp-surface)] border border-[var(--exp-border)] overflow-hidden divide-y divide-[var(--exp-border-subtle)]/70">
            {filteredTree.length === 0 ? (
              <div className="py-10 text-center text-xs text-[var(--exp-ink-muted)]">
                No categories found.
              </div>
            ) : (
              filteredTree.map((parent) => {
                const isSelected = activeParent?._id === parent._id;
                return (
                  <div
                    key={parent._id}
                    role="button"
                    tabIndex={0}
                    onClick={() => {
                      setActiveParentId(parent._id);
                      setIsMobileDetail(true);
                      setAddingTag(false);
                      setEditingTagId(null);
                    }}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        setActiveParentId(parent._id);
                        setIsMobileDetail(true);
                      }
                    }}
                    className={`px-4 py-3 flex items-center justify-between gap-2 cursor-pointer transition-colors ${
                      isSelected
                        ? "bg-[var(--exp-accent-glow)]"
                        : "hover:bg-[var(--exp-surface-alt)]/40"
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span
                        style={{ backgroundColor: parent.color || "#15803D" }}
                        className="w-2.5 h-2.5 rounded-full shrink-0"
                      />
                      <span className="text-[13.5px] font-semibold text-[var(--exp-ink)] truncate">
                        {parent.label}
                      </span>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <span className="px-1.5 py-0.5 rounded bg-[var(--exp-surface-alt)] text-[10.5px] font-semibold text-[var(--exp-ink-muted)] tabular-nums">
                        {parent.subCategories?.length || 0}
                      </span>
                      <ChevronRight
                        size={14}
                        className="text-[var(--exp-ink-muted)] opacity-60"
                      />
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Right: Tags / Subcategories for Selected Category */}
        <div
          className={`lg:col-span-7 ${
            isMobileDetail ? "block" : "hidden lg:block"
          }`}
        >
          {activeParent ? (
            <div className="rounded-xl bg-[var(--exp-surface)] border border-[var(--exp-border)] overflow-hidden">
              {/* Sub-header */}
              <div className="px-4 py-3 border-b border-[var(--exp-border)] flex items-center justify-between gap-2 bg-[var(--exp-bg)]/50">
                <div className="flex items-center gap-2 min-w-0">
                  <button
                    type="button"
                    onClick={() => setIsMobileDetail(false)}
                    className="lg:hidden p-1 -ml-1 rounded-md text-[var(--exp-ink-muted)] hover:text-[var(--exp-ink)] cursor-pointer"
                    aria-label="Back to categories"
                  >
                    <ArrowLeft size={16} />
                  </button>
                  <span
                    style={{
                      backgroundColor: activeParent.color || "#15803D",
                    }}
                    className="w-2.5 h-2.5 rounded-full shrink-0"
                  />
                  <span className="text-sm font-bold text-[var(--exp-ink)] truncate">
                    {activeParent.label}
                  </span>
                </div>

                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      setCatName(activeParent.label);
                      setCatColor(activeParent.color || COLOR_PRESETS[0]);
                      setCatModal({ mode: "edit", target: activeParent });
                    }}
                    title="Edit category"
                    className="p-1.5 rounded-md text-[var(--exp-ink-muted)] hover:text-[var(--exp-ink)] hover:bg-[var(--exp-surface-alt)] cursor-pointer"
                  >
                    <Edit3 size={14} />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteCategory(activeParent)}
                    title="Delete category"
                    className="p-1.5 rounded-md text-[var(--exp-ink-muted)] hover:text-rose-700 hover:bg-rose-700/10 cursor-pointer"
                  >
                    <Trash2 size={14} />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setEditingTagId(null);
                      setTagInput("");
                      setAddingTag(true);
                    }}
                    className="ml-1 h-7.5 px-2.5 rounded-md bg-[var(--exp-ink)] text-[var(--exp-ink-inverse)] text-[11px] font-semibold inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Plus size={12} />
                    <span>Add Tag</span>
                  </button>
                </div>
              </div>

              {/* Inline Add Tag Row */}
              {addingTag && (
                <div className="px-4 py-2.5 border-b border-[var(--exp-border)] bg-[var(--exp-accent-glow)]/50 flex items-center gap-2">
                  <input
                    ref={newTagRef}
                    type="text"
                    value={tagInput}
                    onChange={(e) => setTagInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") handleSaveTag(activeParent._id);
                      if (e.key === "Escape") setAddingTag(false);
                    }}
                    placeholder="New tag name..."
                    className="flex-1 h-8 px-2.5 rounded-md bg-[var(--exp-surface)] border border-[var(--exp-border)] text-xs font-medium text-[var(--exp-ink)] outline-none focus:border-[var(--exp-accent)]"
                  />
                  <button
                    type="button"
                    onClick={() => handleSaveTag(activeParent._id)}
                    className="p-1.5 rounded-md bg-[var(--exp-accent)] text-[var(--exp-ink-inverse)] cursor-pointer"
                  >
                    <Check size={14} />
                  </button>
                  <button
                    type="button"
                    onClick={() => setAddingTag(false)}
                    className="p-1.5 rounded-md text-[var(--exp-ink-muted)] hover:bg-[var(--exp-surface-alt)] cursor-pointer"
                  >
                    <X size={14} />
                  </button>
                </div>
              )}

              {/* Tags List */}
              <div className="divide-y divide-[var(--exp-border-subtle)]/70">
                {(activeParent.subCategories || []).length === 0 ? (
                  <div className="py-10 text-center text-xs text-[var(--exp-ink-muted)]">
                    No tags in this category yet.
                  </div>
                ) : (
                  activeParent.subCategories.map((sub) => {
                    const isEditing = editingTagId === sub._id;
                    return (
                      <div
                        key={sub._id}
                        className="px-4 py-2.5 flex items-center justify-between gap-2"
                      >
                        {isEditing ? (
                          <div className="flex-1 flex items-center gap-2">
                            <input
                              type="text"
                              autoFocus
                              value={tagInput}
                              onChange={(e) => setTagInput(e.target.value)}
                              onKeyDown={(e) => {
                                if (e.key === "Enter")
                                  handleSaveTag(activeParent._id);
                                if (e.key === "Escape") setEditingTagId(null);
                              }}
                              className="flex-1 h-8 px-2.5 rounded-md bg-[var(--exp-bg)] border border-[var(--exp-accent)] text-xs font-medium text-[var(--exp-ink)] outline-none"
                            />
                            <button
                              type="button"
                              onClick={() => handleSaveTag(activeParent._id)}
                              className="p-1.5 rounded-md bg-[var(--exp-accent)] text-[var(--exp-ink-inverse)] cursor-pointer"
                            >
                              <Check size={13} />
                            </button>
                            <button
                              type="button"
                              onClick={() => setEditingTagId(null)}
                              className="p-1.5 rounded-md text-[var(--exp-ink-muted)] cursor-pointer"
                            >
                              <X size={13} />
                            </button>
                          </div>
                        ) : (
                          <>
                            <span
                              onClick={() => {
                                setAddingTag(false);
                                setEditingTagId(sub._id);
                                setTagInput(sub.label);
                              }}
                              className="text-[13px] font-medium text-[var(--exp-ink)] flex-1 truncate cursor-pointer"
                            >
                              {sub.label}
                            </span>
                            <div className="flex items-center gap-1 shrink-0">
                              <button
                                type="button"
                                onClick={() => {
                                  setAddingTag(false);
                                  setEditingTagId(sub._id);
                                  setTagInput(sub.label);
                                }}
                                className="p-1.5 rounded-md text-[var(--exp-ink-muted)] hover:text-[var(--exp-ink)] hover:bg-[var(--exp-surface-alt)] cursor-pointer"
                              >
                                <Edit3 size={13} />
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDeleteTag(sub)}
                                className="p-1.5 rounded-md text-[var(--exp-ink-muted)] hover:text-rose-700 hover:bg-rose-700/10 cursor-pointer"
                              >
                                <Trash2 size={13} />
                              </button>
                            </div>
                          </>
                        )}
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          ) : (
            <div className="rounded-xl bg-[var(--exp-surface)] border border-[var(--exp-border)] py-12 text-center text-xs text-[var(--exp-ink-muted)]">
              Select a category to view its tags.
            </div>
          )}
        </div>
      </div>

      {/* Create / Edit Category Modal */}
      {catModal && (
        <div className="fixed inset-0 z-150 flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-stone-950/40 backdrop-blur-[2px]"
            onClick={() => setCatModal(null)}
          />
          <form
            onSubmit={handleSaveCategory}
            className="relative w-full max-w-sm bg-[var(--exp-surface)] rounded-xl p-5 shadow-xl border border-[var(--exp-border)] space-y-4"
          >
            <div className="flex items-center justify-between pb-3 border-b border-[var(--exp-border-subtle)]">
              <h3 className="text-sm font-bold text-[var(--exp-ink)]">
                {catModal.mode === "create" ? "New Category" : "Edit Category"}
              </h3>
              <button
                type="button"
                onClick={() => setCatModal(null)}
                className="p-1 text-[var(--exp-ink-muted)] cursor-pointer"
              >
                <X size={16} />
              </button>
            </div>

            <div className="space-y-1">
              <label className="text-[10.5px] font-bold uppercase tracking-wider text-[var(--exp-ink-muted)]">
                Category Name
              </label>
              <input
                type="text"
                required
                value={catName}
                onChange={(e) => setCatName(e.target.value)}
                placeholder="e.g. Dining & Entertainment"
                className="w-full h-9 px-3 rounded-lg bg-[var(--exp-bg)] border border-[var(--exp-border)] text-xs font-medium text-[var(--exp-ink)] outline-none focus:border-[var(--exp-accent)]"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-[10.5px] font-bold uppercase tracking-wider text-[var(--exp-ink-muted)]">
                Color
              </label>
              <div className="flex items-center gap-2">
                {COLOR_PRESETS.map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setCatColor(c)}
                    style={{ backgroundColor: c }}
                    className={`w-7 h-7 rounded-lg cursor-pointer transition-transform ${
                      catColor === c
                        ? "ring-2 ring-[var(--exp-ink)] ring-offset-2 ring-offset-[var(--exp-surface)] scale-105"
                        : "opacity-75 hover:opacity-100"
                    }`}
                  />
                ))}
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full h-9.5 rounded-lg bg-[var(--exp-ink)] text-[var(--exp-ink-inverse)] text-xs font-semibold cursor-pointer disabled:opacity-50"
            >
              {catModal.mode === "create" ? "Create Category" : "Save Changes"}
            </button>
          </form>
        </div>
      )}
    </div>
  );
};

export default ExpenseCategories;
