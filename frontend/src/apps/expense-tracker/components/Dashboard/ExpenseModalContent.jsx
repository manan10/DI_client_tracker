import React, { useState, useEffect, useMemo, useCallback, useRef } from "react";
import { createPortal } from "react-dom";
import {
  X,
  AlertCircle,
  Search,
  ChevronRight,
  ChevronLeft,
  ChevronDown,
  Plus,
  Check,
  Archive,
  QrCode,
  Building2,
  Wallet,
  Tag,
  AlertTriangle,
  Loader2,
  PenLine,
} from "lucide-react";
import { useApi } from "../../../../shared/hooks/useApi";
import { useAuth } from "../../../../shared/hooks/useAuth";

const QUICK_AMOUNTS = [50, 100, 500, 1000];

const ACRONYMS = new Set(["UPI", "EMI", "TV", "AC", "LPG", "ATM", "OTT", "DTH"]);
const SMALL_WORDS = new Set(["and", "or", "of", "for", "in", "on", "to", "the", "a"]);

const formatCategoryLabel = (raw = "") => {
  if (!raw) return "";
  return String(raw)
    .trim()
    .split(/\s+/)
    .map((token, idx) =>
      token
        .split("/")
        .map((part) => {
          if (!part) return "";
          const upper = part.toUpperCase();
          if (ACRONYMS.has(upper)) return upper;
          const lower = part.toLowerCase();
          if (idx > 0 && SMALL_WORDS.has(lower)) return lower;
          return lower.charAt(0).toUpperCase() + lower.slice(1);
        })
        .join("/")
    )
    .join(" ");
};

const formatINR = (val) =>
  new Intl.NumberFormat("en-IN", { maximumFractionDigits: 0 }).format(
    Number(val) || 0
  );

const formatDisplayAmount = (val) => {
  if (!val) return "";
  const number = val.toString().replace(/[^0-9]/g, "");
  return number ? new Intl.NumberFormat("en-IN").format(number) : "";
};

const ExpenseModalContent = ({
  setOpen,
  wallets = [],
  expenseData,
  setExpenseData,
  onSubmit,
  loading,
}) => {
  const { request } = useApi();
  const { user } = useAuth();
  const isEditMode = Boolean(expenseData?._id);

  // "main" | "wallet" | "category"
  const [view, setView] = useState("main");

  // Wallet picker state
  const [walletTab, setWalletTab] = useState(() => {
    if (!expenseData?.sourceWallet) return "cash";
    const current = wallets.find((w) => w._id === expenseData.sourceWallet);
    return current?.isVirtual ? "digital" : "cash";
  });
  const [walletSearch, setWalletSearch] = useState("");

  // Category combobox & picker state
  const [categoryTree, setCategoryTree] = useState([]);
  const [categoryQuery, setCategoryQuery] = useState("");
  const [isCatDropdownOpen, setIsCatDropdownOpen] = useState(false);
  const [selectedParent, setSelectedParent] = useState(null);
  const [isAddingParent, setIsAddingParent] = useState(false);
  const [newParentName, setNewParentName] = useState("");
  const [isAddingSub, setIsAddingSub] = useState(false);
  const [newSubName, setNewSubName] = useState("");

  const [localError, setLocalError] = useState("");
  const [viewportBox, setViewportBox] = useState(() => ({
    height: typeof window !== "undefined" ? window.visualViewport?.height || window.innerHeight : null,
    offsetTop: typeof window !== "undefined" ? window.visualViewport?.offsetTop || 0 : 0,
  }));
  const amountInputRef = useRef(null);
  const categoryBoxRef = useRef(null);

  const { cashWallets, digitalWallets, orderedWallets } = useMemo(() => {
    const cash = [...(wallets || []).filter((w) => !w.isVirtual)];
    const digital = [...(wallets || []).filter((w) => w.isVirtual)];
    const drawerIdx = cash.findIndex((w) => {
      const n = (w.walletName || "").toLowerCase();
      return (
        w.isGeneralPool ||
        n.includes("drawer") ||
        n.includes("tijori") ||
        n.includes("cash box") ||
        n.includes("safe")
      );
    });
    if (drawerIdx > 0) {
      const [drawer] = cash.splice(drawerIdx, 1);
      cash.unshift(drawer);
    }
    return {
      cashWallets: cash,
      digitalWallets: digital,
      orderedWallets: [...cash, ...digital],
    };
  }, [wallets]);

  // Default to the logged-in user's own cash wallet when opened via common button
  useEffect(() => {
    if (isEditMode || expenseData?.sourceWallet || orderedWallets.length === 0)
      return;

    const currentUserId = user?._id || user?.id;
    const firstName = user?.name
      ? user.name.trim().split(/\s+/)[0].toLowerCase()
      : "";

    const ownedCashWallet =
      (currentUserId &&
        cashWallets.find(
          (w) =>
            !w.isGeneralPool &&
            (w.user?._id || w.user)?.toString() === currentUserId.toString()
        )) ||
      (firstName &&
        cashWallets.find(
          (w) =>
            !w.isGeneralPool &&
            (w.walletName || "").toLowerCase().includes(firstName)
        )) ||
      cashWallets[0] ||
      orderedWallets[0];

    if (ownedCashWallet?._id) {
      setExpenseData((prev) => ({ ...prev, sourceWallet: ownedCashWallet._id }));
    }
  }, [
    isEditMode,
    expenseData?.sourceWallet,
    orderedWallets,
    cashWallets,
    user,
    setExpenseData,
  ]);

  // Lock body scroll & sync with mobile visualViewport (prevents keyboard jump)
  useEffect(() => {
    document.body.style.overflow = "hidden";

    const vv = window.visualViewport;
    if (!vv) {
      return () => {
        document.body.style.overflow = "unset";
      };
    }

    const syncViewport = () => {
      setViewportBox({
        height: vv.height,
        offsetTop: vv.offsetTop,
      });
    };

    syncViewport();
    vv.addEventListener("resize", syncViewport);
    vv.addEventListener("scroll", syncViewport);

    return () => {
      document.body.style.overflow = "unset";
      vv.removeEventListener("resize", syncViewport);
      vv.removeEventListener("scroll", syncViewport);
    };
  }, []);

  // Auto-focus amount on desktop when on main view
  useEffect(() => {
    if (view === "main" && amountInputRef.current && window.innerWidth >= 768) {
      amountInputRef.current.focus();
    }
  }, [view]);

  // Close category dropdown on outside click
  useEffect(() => {
    if (!isCatDropdownOpen) return;
    const handleOutside = (e) => {
      if (categoryBoxRef.current && !categoryBoxRef.current.contains(e.target)) {
        setIsCatDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, [isCatDropdownOpen]);

  // Escape to close
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === "Escape" && !loading) {
        if (isCatDropdownOpen) {
          setIsCatDropdownOpen(false);
        } else if (view !== "main") {
          setView("main");
          setSelectedParent(null);
        } else {
          setOpen(false);
        }
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [loading, setOpen, view, isCatDropdownOpen]);

  const loadCategories = useCallback(async () => {
    try {
      const res = await request("/categories/tree");
      const rawData = res?.success ? res.data : Array.isArray(res) ? res : [];
      const sortedTree = rawData
        .map((parent) => ({
          ...parent,
          label: formatCategoryLabel(parent.label),
          subCategories: (parent.subCategories || [])
            .map((sub) => ({
              ...sub,
              label: formatCategoryLabel(sub.label),
            }))
            .sort((a, b) => a.label.localeCompare(b.label)),
        }))
        .sort((a, b) => a.label.localeCompare(b.label));
      setCategoryTree(sortedTree);
      setSelectedParent((prev) =>
        prev ? sortedTree.find((p) => p._id === prev._id) || null : null
      );
    } catch (err) {
      console.error("Failed to load category tree", err);
    }
  }, [request]);

  useEffect(() => {
    loadCategories();
  }, [loadCategories]);

  // Flatten all subcategories for fast dropdown / typeahead
  const flatCategories = useMemo(() => {
    const list = [];
    categoryTree.forEach((parent) => {
      (parent.subCategories || []).forEach((sub) => {
        list.push({ ...sub, parentLabel: parent.label });
      });
    });
    return list.sort((a, b) => a.label.localeCompare(b.label));
  }, [categoryTree]);

  // Resolve current category metadata
  const targetCategoryId =
    typeof expenseData?.category === "object"
      ? expenseData.category?._id?.toString()
      : expenseData?.category?.toString();

  const currentCategoryMeta = useMemo(() => {
    if (!categoryTree?.length || !targetCategoryId) return null;
    for (const parent of categoryTree) {
      const sub = parent.subCategories?.find(
        (s) => s._id?.toString() === targetCategoryId
      );
      if (sub) {
        return {
          _id: sub._id,
          label: sub.label,
          parentLabel: parent.label,
        };
      }
      if (parent._id?.toString() === targetCategoryId) {
        return {
          _id: parent._id,
          label: parent.label,
          parentLabel: parent.label,
        };
      }
    }
    return null;
  }, [categoryTree, targetCategoryId]);

  const dropdownCategories = useMemo(() => {
    const q = categoryQuery.trim().toLowerCase();
    if (!q) return flatCategories;
    return flatCategories.filter(
      (item) =>
        item.label.toLowerCase().includes(q) ||
        item.parentLabel.toLowerCase().includes(q)
    );
  }, [categoryQuery, flatCategories]);

  const displayedWallets = useMemo(() => {
    const base = walletTab === "cash" ? cashWallets : digitalWallets;
    const q = walletSearch.trim().toLowerCase();
    if (!q) return base;
    return base.filter((w) => (w.walletName || "").toLowerCase().includes(q));
  }, [walletTab, cashWallets, digitalWallets, walletSearch]);

  const currentWallet = wallets.find((w) => w._id === expenseData.sourceWallet);
  const expenseAmount = Number(expenseData.amount || 0);
  const currentBalance = Number(currentWallet?.balance || 0);
  const originalAmount = Number(
    expenseData._originalAmount !== undefined
      ? expenseData._originalAmount
      : expenseAmount
  );
  const projectedBalance = isEditMode
    ? currentBalance + (originalAmount - expenseAmount)
    : currentBalance - expenseAmount;
  const isOverdrawn =
    Boolean(currentWallet) &&
    !currentWallet.isVirtual &&
    expenseAmount > 0 &&
    projectedBalance < 0;

  const canSubmit =
    !loading &&
    expenseAmount > 0 &&
    Boolean(expenseData.sourceWallet) &&
    Boolean(targetCategoryId);

  const handleClose = () => {
    if (!loading) setOpen(false);
  };

  const handleAmountChange = (e) => {
    const rawValue = e.target.value.replace(/[^0-9]/g, "");
    setExpenseData((prev) => ({ ...prev, amount: rawValue }));
  };

  const handleAddQuickAmount = (delta) => {
    const next = (Number(expenseData.amount) || 0) + delta;
    setExpenseData((prev) => ({ ...prev, amount: String(next) }));
  };

  const handleCreateParent = async () => {
    if (!newParentName.trim()) {
      setIsAddingParent(false);
      return;
    }
    const res = await request("/categories", "POST", {
      label: newParentName.trim(),
      color: "#64748b",
      icon: "Folder",
    });
    if (res?.success) {
      await loadCategories();
      setNewParentName("");
      setIsAddingParent(false);
    } else {
      setLocalError("Failed to create category");
    }
  };

  const handleCreateSub = async () => {
    if (!newSubName.trim() || !selectedParent) {
      setIsAddingSub(false);
      return;
    }
    const res = await request(`/categories/${selectedParent._id}/sub`, "POST", {
      label: newSubName.trim(),
    });
    if (res?.success) {
      await loadCategories();
      setNewSubName("");
      setIsAddingSub(false);
    } else {
      setLocalError("Failed to create entry");
    }
  };

  const handleFinalSubmit = async (e) => {
    if (e) e.preventDefault();
    if (!canSubmit) return;
    setLocalError("");

    try {
      await onSubmit(e);
    } catch (err) {
      setLocalError(err.message || "Entry failed.");
    }
  };

  const renderWalletIcon = (w) => {
    if (!w) return <Wallet size={16} />;
    const name = (w.walletName || "").toLowerCase();
    if (w.isGeneralPool || name.includes("drawer") || name.includes("tijori")) {
      return <Archive size={16} />;
    }
    if (w.isVirtual) {
      return name.includes("upi") ? (
        <QrCode size={16} />
      ) : (
        <Building2 size={16} />
      );
    }
    return <Wallet size={16} />;
  };

  const handleHeaderBack = () => {
    if (view === "category" && selectedParent) {
      setSelectedParent(null);
      setIsAddingSub(false);
    } else {
      setView("main");
      setWalletSearch("");
      setSelectedParent(null);
    }
  };

  const categoryDisplayValue = isCatDropdownOpen
    ? categoryQuery
    : currentCategoryMeta
    ? currentCategoryMeta.label
    : categoryQuery;

  const isMobileViewport =
    typeof window !== "undefined" && window.innerWidth < 640;

  return createPortal(
    <div
      style={{
        fontFamily: "'Nunito Sans', sans-serif",
        ...(isMobileViewport && viewportBox.height
          ? {
              height: `${viewportBox.height}px`,
              top: `${viewportBox.offsetTop}px`,
              bottom: "auto",
            }
          : {}),
      }}
      className="fixed inset-x-0 top-0 bottom-0 z-100 flex items-end sm:items-center justify-center p-0 sm:p-4 text-left"
    >
      {/* Dimmed Backdrop */}
      <div
        className="fixed inset-0 bg-stone-950/40 backdrop-blur-[2px] transition-opacity animate-in fade-in duration-200"
        onClick={handleClose}
      />

      {/* Modal / Bottom Sheet */}
      <div
        style={
          isMobileViewport && viewportBox.height
            ? { maxHeight: `${Math.max(viewportBox.height - 16, 260)}px` }
            : undefined
        }
        className="relative w-full max-w-lg bg-[var(--exp-surface)] rounded-t-3xl sm:rounded-2xl shadow-2xl flex flex-col sm:max-h-[85vh] overflow-hidden border-t sm:border border-[var(--exp-border)] z-10 animate-in slide-in-from-bottom-6 sm:zoom-in-95 duration-200"
      >
        {/* Mobile Grab Handle */}
        <div className="sm:hidden flex justify-center pt-2.5 pb-0.5 shrink-0">
          <span className="w-9 h-1 rounded-full bg-[var(--exp-border-subtle)]" />
        </div>

        {/* HEADER */}
        <div className="flex items-center justify-between px-5 py-3 border-b border-[var(--exp-border)]/70 shrink-0">
          {view === "main" ? (
            <span className="text-[13px] font-bold tracking-tight text-[var(--exp-ink)]">
              {isEditMode ? "Edit Expense" : "Log Expense"}
            </span>
          ) : (
            <button
              type="button"
              onClick={handleHeaderBack}
              className="inline-flex items-center gap-1.5 -ml-1 text-xs font-bold text-[var(--exp-ink)] hover:text-[var(--exp-accent-text)] transition-colors cursor-pointer"
            >
              <ChevronLeft size={16} />
              <span>
                {view === "wallet"
                  ? "Select Wallet"
                  : selectedParent
                  ? selectedParent.label
                  : "All Categories"}
              </span>
            </button>
          )}

          <button
            type="button"
            onClick={handleClose}
            className="p-1.5 -mr-1 rounded-lg text-[var(--exp-ink-muted)] hover:text-[var(--exp-ink)] hover:bg-[var(--exp-surface-alt)]/60 transition-colors cursor-pointer outline-none"
            aria-label="Close modal"
          >
            <X size={16} strokeWidth={2.4} />
          </button>
        </div>

        {/* =============================================================== */}
        {/* VIEW 1: CLEAN SUMMARY FORM                                      */}
        {/* =============================================================== */}
        {view === "main" && (
          <form
            onSubmit={handleFinalSubmit}
            className="flex-1 flex flex-col min-h-0"
          >
            <div className="flex-1 overflow-y-auto no-scrollbar px-5 py-4 space-y-4">
              {localError && (
                <div className="flex items-start gap-2 p-3 rounded-xl bg-rose-700/10 border border-rose-700/20 text-rose-700">
                  <AlertCircle size={14} className="shrink-0 mt-0.5" />
                  <p className="text-xs font-semibold leading-snug">
                    {localError}
                  </p>
                </div>
              )}

              {/* Open Hero Amount (No Outer Box) */}
              <div className="pt-2 pb-1 text-center">
                <div className="inline-flex items-baseline justify-center gap-0.5">
                  <span className="text-2xl font-bold text-[var(--exp-ink-muted)]">
                    ₹
                  </span>
                  <input
                    ref={amountInputRef}
                    type="text"
                    inputMode="numeric"
                    placeholder="0"
                    value={formatDisplayAmount(expenseData.amount)}
                    onChange={handleAmountChange}
                    onWheel={(e) => e.target.blur()}
                    style={{
                      width: `${Math.max(
                        (formatDisplayAmount(expenseData.amount) || "0").length,
                        1
                      ) + 0.35}ch`,
                    }}
                    className="min-w-[1.2ch] max-w-[10ch] bg-transparent text-left text-[42px] leading-none font-extrabold tracking-tight tabular-nums text-[var(--exp-ink)] outline-none placeholder:text-[var(--exp-ink-muted)]/35"
                  />
                </div>

                <div className="mt-3.5 flex items-center justify-center gap-1.5 flex-wrap">
                  {QUICK_AMOUNTS.map((amt) => (
                    <button
                      key={amt}
                      type="button"
                      onClick={() => handleAddQuickAmount(amt)}
                      className="px-2.5 py-1 rounded-full bg-[var(--exp-bg)] border border-[var(--exp-border)] text-[11px] font-bold text-[var(--exp-ink-muted)] hover:text-[var(--exp-ink)] hover:border-[var(--exp-ink)]/30 active:scale-95 transition-all cursor-pointer touch-manipulation tabular-nums"
                    >
                      +₹{formatINR(amt)}
                    </button>
                  ))}
                  {expenseAmount > 0 && (
                    <button
                      type="button"
                      onClick={() =>
                        setExpenseData((prev) => ({ ...prev, amount: "" }))
                      }
                      className="px-2.5 py-1 rounded-full text-[11px] font-semibold text-rose-700 hover:bg-rose-700/10 transition-colors cursor-pointer"
                    >
                      Clear
                    </button>
                  )}
                </div>
              </div>

              {/* Unified Grouped Details Card */}
              <div className="rounded-2xl border border-[var(--exp-border)] bg-[var(--exp-bg)]/80 divide-y divide-[var(--exp-border-subtle)]/70">
                {/* Row 1: Paid From */}
                <button
                  type="button"
                  onClick={() => {
                    setIsCatDropdownOpen(false);
                    setWalletSearch("");
                    setWalletTab(currentWallet?.isVirtual ? "digital" : "cash");
                    setView("wallet");
                  }}
                  className="w-full px-3.5 py-3 flex items-center justify-between gap-3 text-left hover:bg-[var(--exp-surface-alt)]/35 active:bg-[var(--exp-surface-alt)]/55 transition-colors cursor-pointer touch-manipulation rounded-t-2xl"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="w-9 h-9 rounded-xl bg-[var(--exp-surface)] border border-[var(--exp-border)] text-[var(--exp-ink)] flex items-center justify-center shrink-0">
                      {renderWalletIcon(currentWallet)}
                    </span>
                    <div className="min-w-0">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-[var(--exp-ink-muted)] block">
                        Paid From
                      </span>
                      <span className="text-[13.5px] font-bold text-[var(--exp-ink)] truncate block">
                        {currentWallet?.walletName || "Select wallet"}
                      </span>
                      {currentWallet && !currentWallet.isVirtual && (
                        <span className="text-[11px] text-[var(--exp-ink-muted)] tabular-nums block">
                          Balance: ₹{formatINR(currentWallet.balance)}
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-1 text-xs font-semibold text-[var(--exp-accent-text)] shrink-0">
                    <span>Change</span>
                    <ChevronRight size={14} />
                  </div>
                </button>

                {/* Row 2: Typeable Category Combobox + Dropdown */}
                <div className="relative" ref={categoryBoxRef}>
                  <div className="px-3.5 py-3 flex items-center gap-3">
                    <span
                      className={`w-9 h-9 rounded-xl border flex items-center justify-center shrink-0 transition-colors ${
                        currentCategoryMeta
                          ? "bg-[var(--exp-accent-glow)] border-[var(--exp-accent)]/25 text-[var(--exp-accent-text)]"
                          : "bg-[var(--exp-surface)] border-[var(--exp-border)] text-[var(--exp-ink-muted)]"
                      }`}
                    >
                      <Tag size={15} />
                    </span>

                    <div className="flex-1 min-w-0">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-[var(--exp-ink-muted)] block">
                        Category
                      </span>
                      <input
                        type="text"
                        placeholder="Type or choose category..."
                        value={categoryDisplayValue}
                        onFocus={() => {
                          setCategoryQuery("");
                          setIsCatDropdownOpen(true);
                        }}
                        onChange={(e) => {
                          setCategoryQuery(e.target.value);
                          setIsCatDropdownOpen(true);
                        }}
                        className="w-full bg-transparent text-[13.5px] font-bold text-[var(--exp-ink)] placeholder:font-semibold placeholder:text-[var(--exp-ink-muted)]/75 outline-none mt-0.5"
                      />
                    </div>

                    <div className="flex items-center gap-1 shrink-0">
                      {(currentCategoryMeta || categoryQuery) && (
                        <button
                          type="button"
                          onClick={() => {
                            setCategoryQuery("");
                            setExpenseData((prev) => ({
                              ...prev,
                              category: "",
                            }));
                            setIsCatDropdownOpen(true);
                          }}
                          className="p-1 rounded-md text-[var(--exp-ink-muted)] hover:text-[var(--exp-ink)] hover:bg-[var(--exp-surface-alt)]/60 cursor-pointer"
                          aria-label="Clear category"
                        >
                          <X size={13} />
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => setIsCatDropdownOpen((prev) => !prev)}
                        className="p-1 rounded-md text-[var(--exp-ink-muted)] hover:text-[var(--exp-ink)] cursor-pointer"
                        aria-label="Toggle category list"
                      >
                        <ChevronDown
                          size={15}
                          className={`transition-transform ${
                            isCatDropdownOpen ? "rotate-180" : ""
                          }`}
                        />
                      </button>
                    </div>
                  </div>

                  {/* Dropdown List */}
                  {isCatDropdownOpen && (
                    <div className="mx-3 mb-3 rounded-xl border border-[var(--exp-border)] bg-[var(--exp-surface)] shadow-lg overflow-hidden">
                      <div className="max-h-48 overflow-y-auto divide-y divide-[var(--exp-border-subtle)]/50">
                        {dropdownCategories.length > 0 ? (
                          dropdownCategories.map((item) => {
                            const active = targetCategoryId === item._id;
                            return (
                              <button
                                key={item._id}
                                type="button"
                                onClick={() => {
                                  setExpenseData((prev) => ({
                                    ...prev,
                                    category: item._id,
                                  }));
                                  setCategoryQuery("");
                                  setIsCatDropdownOpen(false);
                                }}
                                className={`w-full px-3.5 py-2.5 flex items-center justify-between gap-2 text-left transition-colors cursor-pointer touch-manipulation ${
                                  active
                                    ? "bg-[var(--exp-accent-glow)] text-[var(--exp-accent-text)]"
                                    : "hover:bg-[var(--exp-surface-alt)]/50 text-[var(--exp-ink)]"
                                }`}
                              >
                                <span className="text-xs font-bold truncate">
                                  {item.label}
                                </span>
                                <span className="text-[11px] text-[var(--exp-ink-muted)] shrink-0">
                                  {item.parentLabel}
                                </span>
                              </button>
                            );
                          })
                        ) : (
                          <div className="p-4 text-center space-y-2.5">
                            <p className="text-xs text-[var(--exp-ink-muted)]">
                              No categories match "{categoryQuery}".
                            </p>
                            <button
                              type="button"
                              onClick={() => {
                                setIsCatDropdownOpen(false);
                                setSelectedParent(null);
                                setView("category");
                              }}
                              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[var(--exp-bg)] border border-[var(--exp-border)] text-xs font-bold text-[var(--exp-accent-text)] hover:bg-[var(--exp-surface-alt)]/50 cursor-pointer"
                            >
                              <span>Browse all categories</span>
                              <ChevronRight size={13} />
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </div>

                {/* Row 3: Optional Note */}
                <div className="px-3.5 py-3 flex items-center gap-3">
                  <span className="w-9 h-9 rounded-xl bg-[var(--exp-surface)] border border-[var(--exp-border)] text-[var(--exp-ink-muted)] flex items-center justify-center shrink-0">
                    <PenLine size={15} />
                  </span>
                  <div className="flex-1 min-w-0">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[var(--exp-ink-muted)] block">
                      Note
                    </span>
                    <input
                      type="text"
                      placeholder="Add a note (optional)"
                      value={expenseData.description || ""}
                      onChange={(e) =>
                        setExpenseData((prev) => ({
                          ...prev,
                          description: e.target.value,
                        }))
                      }
                      className="w-full bg-transparent text-[13px] font-medium text-[var(--exp-ink)] placeholder:text-[var(--exp-ink-muted)]/70 outline-none mt-0.5"
                    />
                  </div>
                </div>
              </div>

              {isOverdrawn && (
                <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-amber-500/10 border border-amber-500/25 text-amber-800 text-xs font-semibold">
                  <AlertTriangle size={14} className="shrink-0" />
                  <span>
                    Exceeds {currentWallet?.walletName} balance by ₹
                    {formatINR(Math.abs(projectedBalance))}
                  </span>
                </div>
              )}
            </div>

            {/* Sticky Footer */}
            <div className="px-5 py-3.5 border-t border-[var(--exp-border)] bg-[var(--exp-surface)] shrink-0 pb-[calc(0.875rem+env(safe-area-inset-bottom))]">
              <button
                type="submit"
                disabled={!canSubmit}
                className="w-full h-11.5 rounded-xl bg-[var(--exp-ink)] text-[var(--exp-ink-inverse)] font-bold text-xs uppercase tracking-[0.14em] flex items-center justify-center gap-2 hover:opacity-90 active:scale-[0.99] disabled:opacity-35 transition-all cursor-pointer touch-manipulation shadow-sm"
              >
                {loading ? (
                  <>
                    <Loader2 size={15} className="animate-spin" />
                    <span>Saving...</span>
                  </>
                ) : (
                  <span>
                    {isEditMode ? "Update Expense" : "Save Expense"}
                    {expenseAmount > 0 ? ` • ₹${formatINR(expenseAmount)}` : ""}
                  </span>
                )}
              </button>
            </div>
          </form>
        )}

        {/* =============================================================== */}
        {/* VIEW 2: SLIDE-OVER WALLET PICKER (15+ WALLETS FRIENDLY)         */}
        {/* =============================================================== */}
        {view === "wallet" && (
          <div className="flex-1 flex flex-col min-h-0 animate-in fade-in slide-in-from-right-4 duration-150">
            <div className="px-5 pt-3.5 pb-2.5 space-y-2.5 border-b border-[var(--exp-border-subtle)]/70 shrink-0">
              <div className="grid grid-cols-2 p-1 rounded-xl bg-[var(--exp-bg)] border border-[var(--exp-border)]">
                {[
                  { id: "cash", label: `Cash (${cashWallets.length})` },
                  { id: "digital", label: `Digital (${digitalWallets.length})` },
                ].map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setWalletTab(t.id)}
                    className={`py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                      walletTab === t.id
                        ? "bg-[var(--exp-surface)] text-[var(--exp-ink)] shadow-2xs"
                        : "text-[var(--exp-ink-muted)]"
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>

              <div className="relative">
                <Search
                  size={14}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--exp-ink-muted)]"
                />
                <input
                  type="text"
                  placeholder="Search wallets..."
                  value={walletSearch}
                  onChange={(e) => setWalletSearch(e.target.value)}
                  className="w-full h-9 pl-9 pr-3 rounded-xl bg-[var(--exp-bg)] border border-[var(--exp-border)] text-xs font-medium text-[var(--exp-ink)] placeholder:text-[var(--exp-ink-muted)]/70 outline-none focus:border-[var(--exp-accent)]"
                />
              </div>
            </div>

            <div className="flex-1 overflow-y-auto no-scrollbar p-4 space-y-1.5 pb-[calc(1rem+env(safe-area-inset-bottom))]">
              {displayedWallets.length > 0 ? (
                displayedWallets.map((w) => {
                  const selected = expenseData.sourceWallet === w._id;
                  return (
                    <button
                      key={w._id}
                      type="button"
                      onClick={() => {
                        setExpenseData((prev) => ({
                          ...prev,
                          sourceWallet: w._id,
                        }));
                        setView("main");
                        setWalletSearch("");
                      }}
                      className={`w-full px-3.5 py-2.5 rounded-xl border flex items-center justify-between gap-3 text-left transition-all cursor-pointer touch-manipulation ${
                        selected
                          ? "bg-[var(--exp-accent-glow)] border-[var(--exp-accent)]/35 text-[var(--exp-ink)]"
                          : "bg-[var(--exp-bg)] border-[var(--exp-border)] hover:bg-[var(--exp-surface-alt)]/40 text-[var(--exp-ink)]"
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <span className="w-8.5 h-8.5 rounded-lg bg-[var(--exp-surface)] border border-[var(--exp-border)] flex items-center justify-center shrink-0">
                          {renderWalletIcon(w)}
                        </span>
                        <div className="min-w-0">
                          <p className="text-[13px] font-bold truncate">
                            {w.walletName}
                          </p>
                          <p className="text-[11px] text-[var(--exp-ink-muted)] tabular-nums">
                            {w.isVirtual
                              ? "Digital Account"
                              : `₹${formatINR(w.balance)}`}
                          </p>
                        </div>
                      </div>
                      {selected && (
                        <Check
                          size={16}
                          strokeWidth={2.5}
                          className="text-[var(--exp-accent-text)] shrink-0"
                        />
                      )}
                    </button>
                  );
                })
              ) : (
                <p className="py-8 text-center text-xs text-[var(--exp-ink-muted)]">
                  No wallets match "{walletSearch}".
                </p>
              )}
            </div>
          </div>
        )}

        {/* =============================================================== */}
        {/* VIEW 3: ALL CATEGORIES FALLBACK BROWSER                         */}
        {/* =============================================================== */}
        {view === "category" && (
          <div className="flex-1 overflow-y-auto no-scrollbar p-5 space-y-3 pb-[calc(1.25rem+env(safe-area-inset-bottom))] animate-in fade-in slide-in-from-right-4 duration-150">
            {selectedParent ? (
              <>
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--exp-ink-muted)]">
                    {selectedParent.subCategories?.length || 0} items
                  </span>
                  <button
                    type="button"
                    onClick={() => setIsAddingSub((p) => !p)}
                    className="inline-flex items-center gap-1 text-xs font-bold text-[var(--exp-accent-text)] cursor-pointer"
                  >
                    <Plus size={13} />
                    <span>New Entry</span>
                  </button>
                </div>

                {isAddingSub && (
                  <div className="flex gap-2">
                    <input
                      type="text"
                      placeholder="Subcategory name..."
                      value={newSubName}
                      onChange={(e) => setNewSubName(e.target.value)}
                      className="flex-1 h-9 px-3 rounded-xl bg-[var(--exp-bg)] border border-[var(--exp-border)] text-xs outline-none focus:border-[var(--exp-accent)]"
                    />
                    <button
                      type="button"
                      onClick={handleCreateSub}
                      className="px-3.5 h-9 rounded-xl bg-[var(--exp-accent)] text-white text-xs font-bold cursor-pointer"
                    >
                      Add
                    </button>
                  </div>
                )}

                <div className="grid grid-cols-2 gap-2">
                  {(selectedParent.subCategories || []).map((sub) => {
                    const active = targetCategoryId === sub._id;
                    return (
                      <button
                        key={sub._id}
                        type="button"
                        onClick={() => {
                          setExpenseData((prev) => ({
                            ...prev,
                            category: sub._id,
                          }));
                          setCategoryQuery("");
                          setView("main");
                          setSelectedParent(null);
                        }}
                        className={`px-3.5 py-2.5 rounded-xl border text-left text-xs font-bold transition-all cursor-pointer touch-manipulation ${
                          active
                            ? "bg-[var(--exp-accent)] text-white border-[var(--exp-accent)]"
                            : "bg-[var(--exp-bg)] text-[var(--exp-ink)] border-[var(--exp-border)] hover:bg-[var(--exp-surface-alt)]/40"
                        }`}
                      >
                        {sub.label}
                      </button>
                    );
                  })}
                </div>
              </>
            ) : (
              <>
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--exp-ink-muted)]">
                    Category Groups
                  </span>
                  <button
                    type="button"
                    onClick={() => setIsAddingParent((p) => !p)}
                    className="inline-flex items-center gap-1 text-xs font-bold text-[var(--exp-accent-text)] cursor-pointer"
                  >
                    <Plus size={13} />
                    <span>New Group</span>
                  </button>
                </div>

                {isAddingParent && (
                  <div className="flex gap-2">
                    <input
                      type="text"
                      placeholder="Group name..."
                      value={newParentName}
                      onChange={(e) => setNewParentName(e.target.value)}
                      className="flex-1 h-9 px-3 rounded-xl bg-[var(--exp-bg)] border border-[var(--exp-border)] text-xs outline-none focus:border-[var(--exp-accent)]"
                    />
                    <button
                      type="button"
                      onClick={handleCreateParent}
                      className="px-3.5 h-9 rounded-xl bg-[var(--exp-accent)] text-white text-xs font-bold cursor-pointer"
                    >
                      Add
                    </button>
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {categoryTree.map((parent) => (
                    <button
                      key={parent._id}
                      type="button"
                      onClick={() => setSelectedParent(parent)}
                      className="px-3.5 py-3 rounded-xl bg-[var(--exp-bg)] border border-[var(--exp-border)] flex items-center justify-between text-left hover:bg-[var(--exp-surface-alt)]/40 cursor-pointer touch-manipulation"
                    >
                      <div className="min-w-0">
                        <span className="text-xs font-bold text-[var(--exp-ink)] block truncate">
                          {parent.label}
                        </span>
                        <span className="text-[10.5px] text-[var(--exp-ink-muted)]">
                          {parent.subCategories?.length || 0} items
                        </span>
                      </div>
                      <ChevronRight
                        size={14}
                        className="text-[var(--exp-ink-muted)] shrink-0"
                      />
                    </button>
                  ))}
                </div>
              </>
            )}
          </div>
        )}
      </div>
    </div>,
    document.body
  );
};

export default ExpenseModalContent;
