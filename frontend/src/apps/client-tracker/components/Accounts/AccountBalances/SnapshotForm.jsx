import React, { useState, useEffect, useRef, useMemo } from "react";
import { useVisualViewportModal } from "../../../../../shared/hooks/useVisualViewportModal";
import {
  X,
  Calendar as CalendarIcon,
  FileText,
  Landmark,
  CheckCircle2,
  Info,
  Keyboard,
  CornerDownLeft,
  Loader2,
  ChevronLeft,
  ChevronRight,
  RotateCcw,
} from "lucide-react";

const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

const WEEKDAYS = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];

const formatLocalISO = (dateObj) => {
  const y = dateObj.getFullYear();
  const m = String(dateObj.getMonth() + 1).padStart(2, "0");
  const d = String(dateObj.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
};

const parseISODate = (isoStr) => {
  if (!isoStr) return new Date();
  const [y, m, d] = isoStr.split("-").map(Number);
  return new Date(y, (m || 1) - 1, d || 1);
};

/* ========================================================================= */
/* CUSTOM THEMED DATE PICKER (NO NATIVE BROWSER UI)                          */
/* ========================================================================= */
const CustomDatePicker = ({ value, onChange }) => {
  const [open, setOpen] = useState(false);
  const selectedDate = useMemo(() => parseISODate(value), [value]);
  const [viewYear, setViewYear] = useState(selectedDate.getFullYear());
  const [viewMonth, setViewMonth] = useState(selectedDate.getMonth());
  const containerRef = useRef(null);

  useEffect(() => {
    const d = parseISODate(value);
    setViewYear(d.getFullYear());
    setViewMonth(d.getMonth());
  }, [value]);

  useEffect(() => {
    const handleOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, []);

  const daysGrid = useMemo(() => {
    const firstDay = new Date(viewYear, viewMonth, 1).getDay();
    const totalDays = new Date(viewYear, viewMonth + 1, 0).getDate();
    const cells = [];
    for (let i = 0; i < firstDay; i++) cells.push(null);
    for (let d = 1; d <= totalDays; d++) {
      cells.push(new Date(viewYear, viewMonth, d));
    }
    return cells;
  }, [viewYear, viewMonth]);

  const handlePrevMonth = () => {
    if (viewMonth === 0) {
      setViewMonth(11);
      setViewYear((y) => y - 1);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const handleNextMonth = () => {
    if (viewMonth === 11) {
      setViewMonth(0);
      setViewYear((y) => y + 1);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  const selectDate = (dateObj) => {
    onChange(formatLocalISO(dateObj));
    setOpen(false);
  };

  const applyPreset = (offsetDays) => {
    const d = new Date();
    d.setDate(d.getDate() + offsetDays);
    selectDate(d);
  };

  const displayLabel = selectedDate.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });

  const weekdayLabel = selectedDate.toLocaleDateString("en-IN", {
    weekday: "long",
  });

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-lg border text-left transition-all outline-none cursor-pointer ${
          open
            ? "bg-white dark:bg-[#09090B] border-sky-500 dark:border-sky-400 ring-2 ring-sky-500/15"
            : "bg-white dark:bg-[#09090B] border-slate-200 dark:border-white/[0.12] dark:shadow-[inset_0_2px_6px_rgba(0,0,0,0.65)] hover:border-slate-300 dark:hover:border-white/[0.22]"
        }`}
      >
        <div className="flex items-center gap-2.5">
          <div className="p-1.5 rounded-md bg-sky-50 dark:bg-sky-500/10 text-sky-600 dark:text-sky-400">
            <CalendarIcon size={14} strokeWidth={2.2} />
          </div>
          <div>
            <p className="sora-font text-sm font-semibold text-slate-900 dark:text-zinc-100 leading-tight">
              {displayLabel}
            </p>
            <p className="text-[11px] text-slate-400 dark:text-zinc-400">
              {weekdayLabel}
            </p>
          </div>
        </div>
        <span className="text-[11px] font-semibold text-sky-600 dark:text-sky-300 bg-sky-50 dark:bg-sky-500/10 px-2 py-0.5 rounded border border-sky-200/70 dark:border-sky-500/20">
          Change
        </span>
      </button>

      {open && (
        <div className="absolute left-0 right-0 mt-2 z-50 bg-white dark:bg-gradient-to-b dark:from-[#1A1A1F] dark:to-[#121215] border border-slate-200 dark:border-white/[0.11] dark:shadow-[inset_0_1px_0_0_rgba(255,255,255,0.09),0_10px_28px_-10px_rgba(0,0,0,0.9)] rounded-lg shadow-xl p-3.5 animate-in fade-in zoom-in-95 duration-150">
          {/* Quick Presets */}
          <div className="flex items-center gap-1.5 pb-3 mb-3 border-b border-slate-100 dark:border-white/[0.08]">
            <button
              type="button"
              onClick={() => applyPreset(0)}
              className="flex-1 py-1.5 px-2 rounded-md text-[11px] font-semibold bg-slate-50 hover:bg-sky-50 dark:bg-[#16161A] dark:hover:bg-[#1D1D23] text-slate-700 dark:text-zinc-300 hover:text-sky-700 dark:hover:text-sky-300 border border-slate-200/80 dark:border-white/[0.09] dark:shadow-[inset_0_1px_0_0_rgba(255,255,255,0.06)] dark:hover:border-white/[0.18] transition-colors cursor-pointer"
            >
              Today
            </button>
            <button
              type="button"
              onClick={() => applyPreset(-1)}
              className="flex-1 py-1.5 px-2 rounded-md text-[11px] font-semibold bg-slate-50 hover:bg-sky-50 dark:bg-[#16161A] dark:hover:bg-[#1D1D23] text-slate-700 dark:text-zinc-300 hover:text-sky-700 dark:hover:text-sky-300 border border-slate-200/80 dark:border-white/[0.09] dark:shadow-[inset_0_1px_0_0_rgba(255,255,255,0.06)] dark:hover:border-white/[0.18] transition-colors cursor-pointer"
            >
              Yesterday
            </button>
          </div>

          {/* Month / Year Navigation */}
          <div className="flex items-center justify-between mb-2.5">
            <button
              type="button"
              onClick={handlePrevMonth}
              className="p-1.5 rounded-md hover:bg-slate-100 dark:hover:bg-white/[0.06] text-slate-600 dark:text-zinc-300 transition-colors cursor-pointer"
            >
              <ChevronLeft size={15} />
            </button>
            <span className="sora-font text-xs font-bold text-slate-900 dark:text-zinc-100">
              {MONTHS[viewMonth]} {viewYear}
            </span>
            <button
              type="button"
              onClick={handleNextMonth}
              className="p-1.5 rounded-md hover:bg-slate-100 dark:hover:bg-white/[0.06] text-slate-600 dark:text-zinc-300 transition-colors cursor-pointer"
            >
              <ChevronRight size={15} />
            </button>
          </div>

          {/* Weekday Labels */}
          <div className="grid grid-cols-7 gap-1 text-center mb-1">
            {WEEKDAYS.map((day) => (
              <span
                key={day}
                className="text-[10px] font-semibold text-slate-400 dark:text-zinc-400 py-1"
              >
                {day}
              </span>
            ))}
          </div>

          {/* Calendar Days */}
          <div className="grid grid-cols-7 gap-1">
            {daysGrid.map((cellDate, i) => {
              if (!cellDate) return <div key={`empty-${i}`} />;
              const cellISO = formatLocalISO(cellDate);
              const isSelected = cellISO === value;
              const isToday = cellISO === formatLocalISO(new Date());

              return (
                <button
                  key={cellISO}
                  type="button"
                  onClick={() => selectDate(cellDate)}
                  className={`h-8 rounded-md text-xs font-mono font-semibold transition-colors cursor-pointer ${
                    isSelected
                      ? "bg-sky-600 text-white"
                      : isToday
                        ? "bg-sky-50 dark:bg-sky-500/15 text-sky-600 dark:text-sky-300 border border-sky-200 dark:border-sky-500/30"
                        : "text-slate-700 dark:text-zinc-200 hover:bg-slate-100 dark:hover:bg-white/[0.06]"
                  }`}
                >
                  {cellDate.getDate()}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};

/* ========================================================================= */
/* MAIN SNAPSHOT FORM SIDE DRAWER                                            */
/* ========================================================================= */
const SnapshotForm = ({
  isOpen,
  onClose,
  groupedAccounts,
  inputValues,
  setInputValues,
  entryDate,
  onDateChange,
  note,
  setNote,
  onSave,
  saving,
  editingId,
}) => {
  const drawerRef = useRef(null);
  const groupRefs = useRef({});
  const { containerStyle, sheetStyle } = useVisualViewportModal(isOpen);

  const toIndianCSV = (val) => {
    if (val === undefined || val === null || val === "") return "";
    const parts = val.toString().split(".");
    const integerPart = parts[0].replace(/,/g, "");
    if (!integerPart) return parts.length > 1 ? `0.${parts[1].slice(0, 2)}` : "";
    const formattedInteger = new Intl.NumberFormat("en-IN").format(integerPart);
    return parts.length > 1
      ? `${formattedInteger}.${parts[1].slice(0, 2)}`
      : formattedInteger;
  };

  const totalAbsolute = Object.values(inputValues).reduce((sum, v) => {
    const num = typeof v === "string" ? v.replace(/,/g, "") : v;
    return sum + (Number(num) || 0);
  }, 0);

  const totalInLakhs = totalAbsolute / 100000;
  const isFormValid = Boolean(entryDate && totalAbsolute > 0);

  const filledAccountsCount = useMemo(
    () =>
      Object.values(inputValues).filter((v) => Number(String(v).replace(/,/g, "")) > 0)
        .length,
    [inputValues],
  );

  const totalAccountsCount = useMemo(
    () =>
      Object.values(groupedAccounts).reduce(
        (sum, grp) => sum + (grp.list?.length || 0),
        0,
      ),
    [groupedAccounts],
  );

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (!isOpen) return;
      if (e.key === "Escape") onClose();
      if ((e.ctrlKey || e.metaKey) && e.key === "Enter" && isFormValid && !saving) {
        onSave();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose, onSave, saving, isFormValid]);

  if (!isOpen) return null;

  const handleInputChange = (id, rawValue) => {
    let cleanValue = rawValue.replace(/[^0-9.]/g, "");
    const parts = cleanValue.split(".");
    if (parts.length > 2) {
      cleanValue = parts[0] + "." + parts.slice(1).join("");
    }
    setInputValues({ ...inputValues, [id]: cleanValue });
  };

  const handleClearAll = () => {
    setInputValues({});
  };

  const scrollToGroup = (key) => {
    const el = groupRefs.current[key];
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  // Build sequential tab order across all groups
  const groupEntries = Object.entries(groupedAccounts);
  let runningTabIndex = 1;

  return (
    /* BACKDROP */
    <div
      style={containerStyle}
      className="snapshot-root fixed inset-0 z-9999 flex items-end sm:items-stretch justify-end bg-slate-900/50 dark:bg-black/75 backdrop-blur-xs transition-all"
    >
      {/* RIGHT SIDE DRAWER (Desktop) / BOTTOM SHEET (Mobile) */}
      <div
        ref={drawerRef}
        role="dialog"
        aria-modal="true"
        style={sheetStyle}
        className="w-full h-[92dvh] sm:h-dvh sm:w-212.5 lg:w-237.5 bg-white dark:bg-gradient-to-b dark:from-[#1A1A1F] dark:to-[#121215] rounded-t-2xl sm:rounded-none shadow-2xl flex flex-col overflow-hidden animate-in slide-in-from-bottom-[100%] sm:slide-in-from-bottom-0 sm:slide-in-from-right-[100%] duration-300 border-t sm:border-t-0 sm:border-l border-slate-200 dark:border-white/[0.11] dark:shadow-[inset_0_1px_0_0_rgba(255,255,255,0.09),0_10px_28px_-10px_rgba(0,0,0,0.9)] pb-[env(safe-area-inset-bottom)] sm:pb-0"
      >
        <style>{`
          @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap');
          .snapshot-root,
          .snapshot-root *,
          .sora-font {
            font-family: 'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, sans-serif;
          }
          .snapshot-root .font-mono,
          .snapshot-root .tabular-nums {
            font-variant-numeric: tabular-nums;
          }
        `}</style>

        {/* --- HEADER --- */}
        <div className="px-4 sm:px-6 pt-2.5 sm:pt-4 pb-3.5 sm:pb-4 border-b border-slate-200 dark:border-white/[0.08] bg-slate-50/80 dark:bg-[#111114] shrink-0">
          <div className="sm:hidden w-10 h-1 bg-slate-300 dark:bg-white/20 rounded-full mx-auto mb-3" />
          <div className="flex justify-between items-center">
          <div className="flex items-center gap-3.5">
            <div
              className={`p-2 rounded-lg border ${
                editingId
                  ? "bg-amber-50 dark:bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-200/80 dark:border-amber-500/25"
                  : "bg-sky-50 dark:bg-sky-500/10 text-sky-600 dark:text-sky-400 border-sky-200/80 dark:border-sky-500/25"
              }`}
            >
              <Landmark size={18} strokeWidth={2.2} />
            </div>
            <div>
              <div className="flex items-center gap-2.5">
                <h2 className="sora-font text-base sm:text-lg font-bold text-slate-900 dark:text-zinc-100 tracking-tight">
                  {editingId ? (
                    <>
                      Edit{" "}
                      <span className="font-normal text-sky-600 dark:text-sky-300">
                        Balances
                      </span>
                    </>
                  ) : (
                    <>
                      Record{" "}
                      <span className="font-normal text-sky-600 dark:text-sky-300">
                        Balances
                      </span>
                    </>
                  )}
                </h2>
                <span className="text-[11px] font-mono font-semibold text-slate-500 dark:text-zinc-400 bg-white dark:bg-[#09090B] px-2 py-0.5 rounded-md border border-slate-200 dark:border-white/[0.08]">
                  {filledAccountsCount}/{totalAccountsCount} filled
                </span>
              </div>
              <p className="text-xs text-slate-500 dark:text-zinc-400 mt-0.5">
                Enter the current balance for each account
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {filledAccountsCount > 0 && (
              <button
                type="button"
                onClick={handleClearAll}
                className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-medium text-slate-500 hover:text-slate-900 dark:text-zinc-400 dark:hover:text-zinc-100 hover:bg-slate-200/60 dark:hover:bg-white/[0.06] transition-colors cursor-pointer"
              >
                <RotateCcw size={13} />
                <span>Clear</span>
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="group flex items-center gap-2 px-2.5 py-1.5 rounded-md hover:bg-slate-200/60 dark:hover:bg-white/[0.06] transition-colors outline-none cursor-pointer"
            >
              <kbd className="hidden sm:inline-flex items-center justify-center px-1.5 py-0.5 border border-slate-200 dark:border-white/[0.11] rounded text-[10px] font-mono font-semibold text-slate-400 dark:text-zinc-400 bg-white dark:bg-[#09090B]">
                ESC
              </kbd>
              <X
                size={20}
                className="text-slate-500 group-hover:text-slate-900 dark:text-zinc-400 dark:group-hover:text-zinc-100 transition-colors"
              />
            </button>
          </div>
          </div>
        </div>

        {/* --- DUAL-COLUMN WORKSPACE --- */}
        <div className="flex flex-col sm:flex-row flex-1 overflow-y-auto sm:overflow-hidden bg-white dark:bg-[#09090B]">
          {/* LEFT COLUMN: Date & Note */}
          <div className="w-full sm:w-[310px] lg:w-88 shrink-0 border-b sm:border-b-0 sm:border-r border-slate-200 dark:border-white/[0.08] bg-slate-50/50 dark:bg-[#111114] p-6 flex flex-col gap-5 sm:overflow-y-auto custom-scrollbar">
            {editingId && (
              <div className="bg-amber-50 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/25 rounded-lg p-3.5 flex items-start gap-2.5">
                <Info
                  className="text-amber-600 dark:text-amber-400 shrink-0 mt-0.5"
                  size={16}
                />
                <p className="text-xs text-amber-900 dark:text-amber-200 font-medium leading-relaxed">
                  Updating the saved entry for this date. Saving will replace
                  the previous amounts.
                </p>
              </div>
            )}

            {/* Custom Date Picker */}
            <div className="space-y-2">
              <label className="text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-zinc-300 block">
                Date
              </label>
              <CustomDatePicker value={entryDate} onChange={onDateChange} />
            </div>

            {/* Note Input */}
            <div className="space-y-2 flex-1 flex flex-col">
              <label className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-zinc-300">
                <FileText
                  size={13}
                  className="text-sky-600 dark:text-sky-400"
                />
                <span>Note (Optional)</span>
              </label>

              <textarea
                rows="5"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Add any context or remarks..."
                className="w-full flex-1 min-h-[110px] bg-white dark:bg-[#09090B] border border-slate-200 dark:border-white/[0.12] dark:shadow-[inset_0_2px_6px_rgba(0,0,0,0.65)] rounded-lg px-3.5 py-2.5 text-sm text-slate-900 dark:text-zinc-100 outline-none resize-none focus:border-sky-500 dark:focus:border-sky-400 focus:ring-2 focus:ring-sky-500/15 transition-all placeholder:text-slate-400 dark:placeholder:text-zinc-500"
              />
            </div>

            {/* Holder Quick Jump List */}
            {groupEntries.length > 1 && (
              <div className="hidden sm:block space-y-2 pt-3 border-t border-slate-200/70 dark:border-white/[0.08]">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 dark:text-zinc-400 block">
                  Jump to Holder
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {groupEntries.map(([key, grp]) => (
                    <button
                      key={key}
                      type="button"
                      onClick={() => scrollToGroup(key)}
                      className="px-2.5 py-1 rounded-md text-xs font-medium bg-white dark:bg-[#16161A] hover:bg-sky-50 dark:hover:bg-[#1D1D23] text-slate-700 dark:text-zinc-300 hover:text-sky-700 dark:hover:text-sky-300 border border-slate-200 dark:border-white/[0.09] dark:shadow-[inset_0_1px_0_0_rgba(255,255,255,0.06)] dark:hover:border-white/[0.18] transition-colors cursor-pointer"
                    >
                      {grp.name}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="hidden sm:flex items-center gap-2 pt-3 border-t border-slate-200/70 dark:border-white/[0.08] text-slate-400 dark:text-zinc-400 text-xs">
              <Keyboard size={14} />
              <span>Press Tab to move down accounts</span>
            </div>
          </div>

          {/* RIGHT COLUMN: Account Inputs */}
          <div className="flex-1 p-6 sm:p-8 sm:overflow-y-auto custom-scrollbar bg-white dark:bg-[#09090B]">
            <div className="max-w-3xl mx-auto space-y-8">
              {groupEntries.map(([key, group]) => {
                const groupSubtotal = group.list.reduce((sum, acc) => {
                  const raw = inputValues[acc._id];
                  const num =
                    typeof raw === "string" ? raw.replace(/,/g, "") : raw;
                  return sum + (Number(num) || 0);
                }, 0);

                return (
                  <div
                    key={key}
                    ref={(el) => {
                      groupRefs.current[key] = el;
                    }}
                    className="space-y-3 scroll-mt-4"
                  >
                    {/* Holder Group Header + Live Group Subtotal */}
                    <div className="flex items-center justify-between pb-2 border-b border-slate-200 dark:border-white/[0.08]">
                      <div className="flex items-center gap-2">
                        <span className="w-1.5 h-3.5 rounded-xs bg-sky-500" />
                        <h3 className="sora-font text-xs font-bold text-slate-800 dark:text-zinc-100 uppercase tracking-wider">
                          {group.name}
                        </h3>
                        <span className="text-[11px] text-slate-400 dark:text-zinc-400">
                          ({group.list.length})
                        </span>
                      </div>

                      <span className="font-mono text-xs font-semibold text-slate-500 dark:text-zinc-400 tabular-nums">
                        Subtotal:{" "}
                        <strong className="text-slate-900 dark:text-zinc-100">
                          ₹
                          {new Intl.NumberFormat("en-IN", {
                            maximumFractionDigits: 2,
                          }).format(groupSubtotal)}
                        </strong>
                      </span>
                    </div>

                    {/* Account Rows */}
                    <div className="flex flex-col gap-2">
                      {group.list.map((acc) => {
                        const currentTab = runningTabIndex++;
                        const hasValue =
                          Number(
                            String(inputValues[acc._id] || "").replace(/,/g, ""),
                          ) > 0;

                        return (
                          <div
                            key={acc._id}
                            className={`flex flex-col sm:flex-row sm:items-center justify-between px-4 py-3 rounded-lg border transition-all gap-3 ${
                              hasValue
                                ? "bg-sky-50/35 dark:bg-sky-400/[0.08] border-sky-200/80 dark:border-sky-400/35"
                                : "bg-slate-50/70 dark:bg-[#111114] border-slate-200/90 dark:border-white/[0.08]"
                            } focus-within:bg-white dark:focus-within:bg-[#16161A] focus-within:border-sky-500 dark:focus-within:border-sky-400 focus-within:ring-2 focus-within:ring-sky-500/15`}
                          >
                            <div className="min-w-0 pr-3 flex-1">
                              <label
                                htmlFor={`input-${acc._id}`}
                                className="text-sm font-semibold text-slate-900 dark:text-zinc-100 cursor-pointer block truncate"
                              >
                                {acc.name}
                              </label>
                              {acc.accountNumber && (
                                <span className="text-[11px] font-mono text-slate-400 dark:text-zinc-400 mt-0.5 block">
                                  #{acc.accountNumber}
                                </span>
                              )}
                            </div>

                            <div className="flex items-center justify-end gap-2.5 w-full sm:w-auto shrink-0">
                              <span className="hidden xl:inline-flex items-center gap-1 text-[10px] font-medium text-slate-400 dark:text-zinc-400">
                                Tab <CornerDownLeft size={10} />
                              </span>

                              <div className="relative w-full sm:w-52">
                                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 dark:text-zinc-400 font-mono font-semibold text-xs">
                                  ₹
                                </span>
                                <input
                                  id={`input-${acc._id}`}
                                  type="text"
                                  inputMode="decimal"
                                  tabIndex={currentTab}
                                  value={toIndianCSV(inputValues[acc._id])}
                                  onChange={(e) =>
                                    handleInputChange(acc._id, e.target.value)
                                  }
                                  placeholder="0.00"
                                  className="w-full bg-white dark:bg-[#09090B] border border-slate-200 dark:border-white/[0.12] dark:shadow-[inset_0_2px_6px_rgba(0,0,0,0.65)] rounded-md py-2 pl-7 pr-3 text-right font-mono text-sm font-bold text-slate-900 dark:text-zinc-100 outline-none focus:border-sky-500 dark:focus:border-sky-400 transition-colors tabular-nums placeholder:text-slate-300 dark:placeholder:text-zinc-500"
                                />
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* --- STICKY FOOTER --- */}
        <div className="px-6 py-4 border-t border-slate-200 dark:border-white/[0.08] bg-slate-50/90 dark:bg-[#111114] shrink-0 flex flex-col sm:flex-row justify-between items-center gap-4 z-10">
          <div className="flex items-center gap-3 w-full sm:w-auto justify-between sm:justify-start bg-white dark:bg-[#09090B] px-4 py-2.5 rounded-lg border border-slate-200 dark:border-white/[0.11]">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-zinc-400">
              Total Balance
            </span>
            <div className="flex items-baseline gap-1.5">
              <span
                className={`font-mono text-lg sm:text-xl font-bold tabular-nums ${
                  totalAbsolute > 0
                    ? "text-sky-600 dark:text-sky-300"
                    : "text-slate-900 dark:text-zinc-100"
                }`}
              >
                ₹
                {totalInLakhs.toLocaleString("en-IN", {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2,
                })}
              </span>
              <span className="text-xs font-medium text-slate-400 dark:text-zinc-400">Lakhs</span>
            </div>
          </div>

          <div className="flex items-center gap-3 w-full sm:w-auto">
            <button
              type="button"
              onClick={onClose}
              className="hidden sm:block px-5 py-2.5 text-xs font-semibold text-slate-600 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-zinc-100 transition-colors outline-none cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={onSave}
              disabled={!isFormValid || saving}
              className={`w-full sm:w-auto px-7 py-3 rounded-lg font-semibold text-xs tracking-wide transition-all flex items-center justify-center gap-2 outline-none ${
                isFormValid && !saving
                  ? "bg-sky-600 text-white hover:bg-sky-500 active:scale-[0.99] cursor-pointer"
                  : "bg-slate-200 dark:bg-[#16161A] text-slate-400 dark:text-zinc-500 cursor-not-allowed border border-slate-300/60 dark:border-white/[0.08]"
              }`}
            >
              {saving ? (
                <>
                  <Loader2 size={15} className="animate-spin" />
                  <span>Saving...</span>
                </>
              ) : (
                <>
                  <CheckCircle2 size={15} />
                  <span>Save Balances</span>
                  <kbd
                    className={`hidden sm:inline-flex items-center justify-center px-1.5 py-0.5 rounded text-[10px] font-mono ${
                      isFormValid
                        ? "bg-sky-700/80 text-sky-100 border border-sky-400/30"
                        : "bg-slate-300/60 dark:bg-slate-700 text-slate-500"
                    }`}
                  >
                    ⌘ ↵
                  </kbd>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SnapshotForm;