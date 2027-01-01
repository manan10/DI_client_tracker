import React, { useState, useEffect, useRef, useCallback } from "react";
import {
  ChevronLeft,
  ChevronRight,
  Flame,
  Play,
  BookOpen,
  List,
  Copy,
  Check,
  Printer,
  Clock,
} from "lucide-react";
import {
  formatDurationCompact,
  renderDietaryCodes,
  buildSubGroups,
} from "./recipeMenuUtils";
import { printRecipeMenu } from "./printMenuUtils";
import { toast } from "sonner";

const SINGLE_FLIP_MS = 320;
const MULTI_FLIP_STEP_MS = 150;

const FOCUS_RING =
  "focus-visible:outline-2 focus-visible:outline-[var(--chef-ink)] focus-visible:outline-offset-2";

const BookMenuView = ({
  groupedSections,
  onOpenDetails,
  onOpenCookMode,
  groupBy,
}) => {
  const [activeTabIdx, setActiveTabIdx] = useState(0);
  const [mobileScreen, setMobileScreen] = useState("PAGE");
  const [copiedChapter, setCopiedChapter] = useState(false);

  // 3D Page-Flick Animation State
  const [flipState, setFlipState] = useState(null);
  const [prevGroupKey, setPrevGroupKey] = useState(
    `${groupedSections.length}:${groupBy}`
  );
  const isAnimatingRef = useRef(false);
  const flipTimersRef = useRef([]);
  const lastWheelTurnRef = useRef(0);

  const currentGroupKey = `${groupedSections.length}:${groupBy}`;
  if (currentGroupKey !== prevGroupKey) {
    setPrevGroupKey(currentGroupKey);
    setActiveTabIdx(0);
    setFlipState(null);
  }

  // Mobile Horizontal Touch Swipe Tracking Refs
  const touchStartXRef = useRef(null);
  const touchStartYRef = useRef(null);
  const mobileScrollRef = useRef(null);

  const clearAllFlipTimers = useCallback(() => {
    flipTimersRef.current.forEach((id) => clearTimeout(id));
    flipTimersRef.current = [];
  }, []);

  useEffect(() => {
    clearAllFlipTimers();
    isAnimatingRef.current = false;
  }, [groupedSections.length, groupBy, clearAllFlipTimers]);

  useEffect(() => {
    return () => clearAllFlipTimers();
  }, [clearAllFlipTimers]);

  const totalTabs = Math.max(1, groupedSections.length);
  const safeIdx = Math.min(activeTabIdx, totalTabs - 1);
  const activeSection = groupedSections[safeIdx] || groupedSections[0];
  const progressPercent =
    totalTabs > 0 ? Math.round(((safeIdx + 1) / totalTabs) * 100) : 100;

  const triggerPageTurn = useCallback(
    (targetIdx, explicitDirection = null) => {
      if (totalTabs <= 1 || isAnimatingRef.current) return;

      const normalizedTarget = ((targetIdx % totalTabs) + totalTabs) % totalTabs;
      if (normalizedTarget === safeIdx) return;

      let direction = explicitDirection;
      let stepsCount = 1;

      if (direction === "next") {
        stepsCount = (normalizedTarget - safeIdx + totalTabs) % totalTabs;
      } else if (direction === "prev") {
        stepsCount = (safeIdx - normalizedTarget + totalTabs) % totalTabs;
      } else {
        const diff = normalizedTarget - safeIdx;
        direction = diff > 0 ? "next" : "prev";
        stepsCount = Math.abs(diff);
      }

      if (stepsCount <= 0) return;

      isAnimatingRef.current = true;
      clearAllFlipTimers();

      const stepDuration =
        stepsCount === 1 ? SINGLE_FLIP_MS : MULTI_FLIP_STEP_MS;
      const halfStep = Math.round(stepDuration / 2);

      const runStep = (currentStep, currentPage) => {
        if (currentStep >= stepsCount) {
          setFlipState(null);
          isAnimatingRef.current = false;
          return;
        }

        const nextPage =
          direction === "next"
            ? (currentPage + 1) % totalTabs
            : (currentPage - 1 + totalTabs) % totalTabs;

        setFlipState({ direction, phase: "out", stepMs: halfStep });

        const t1 = setTimeout(() => {
          setActiveTabIdx(nextPage);
          if (mobileScrollRef.current) {
            mobileScrollRef.current.scrollTop = 0;
          }
          setFlipState({ direction, phase: "in", stepMs: halfStep });

          const t2 = setTimeout(() => {
            runStep(currentStep + 1, nextPage);
          }, halfStep);
          flipTimersRef.current.push(t2);
        }, halfStep);

        flipTimersRef.current.push(t1);
      };

      runStep(0, safeIdx);
    },
    [totalTabs, safeIdx, clearAllFlipTimers]
  );

  // Keyboard Left/Right page turn on desktop
  useEffect(() => {
    const onKeyDown = (e) => {
      if (
        document.activeElement?.tagName === "INPUT" ||
        document.activeElement?.tagName === "TEXTAREA"
      ) {
        return;
      }
      if (e.key === "ArrowRight") {
        triggerPageTurn(safeIdx + 1, "next");
      } else if (e.key === "ArrowLeft") {
        triggerPageTurn(safeIdx - 1, "prev");
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [safeIdx, triggerPageTurn]);

  const handleDesktopWheel = (e) => {
    if (totalTabs <= 1) return;
    if (
      Math.abs(e.deltaX) > 36 &&
      Math.abs(e.deltaX) > Math.abs(e.deltaY) * 1.4
    ) {
      const now = Date.now();
      if (now - lastWheelTurnRef.current < 420) return;
      lastWheelTurnRef.current = now;
      if (e.deltaX > 0) {
        triggerPageTurn(safeIdx + 1, "next");
      } else {
        triggerPageTurn(safeIdx - 1, "prev");
      }
    }
  };

  const handleSelectChapter = (idx) => {
    if (window.innerWidth < 768) {
      setActiveTabIdx(idx);
      setMobileScreen("PAGE");
      return;
    }
    triggerPageTurn(idx, null);
  };

  const handleCopyChapter = async () => {
    if (!activeSection) return;
    const subGroups = buildSubGroups(
      activeSection.items,
      groupBy,
      activeSection.groupName
    );
    const hasSubGroups = subGroups.some((sg) => sg.subGroupName);

    let bodyText = "";
    if (!hasSubGroups) {
      bodyText = activeSection.items.map((item) => `- ${item.title}`).join("\n");
    } else {
      bodyText = subGroups
        .map(({ subGroupName, items: subItems }) => {
          const titles = subItems.map((item) => `  - ${item.title}`).join("\n");
          return subGroupName ? `  [${subGroupName}]\n${titles}` : titles;
        })
        .join("\n");
    }

    try {
      await navigator.clipboard.writeText(
        `${activeSection.groupName}\n${bodyText}`
      );
      setCopiedChapter(true);
      toast.success(`Copied "${activeSection.groupName}" to clipboard`);
      setTimeout(() => setCopiedChapter(false), 2000);
    } catch {
      toast.error("Failed to copy chapter");
    }
  };

  const handlePrintChapter = () => {
    if (!activeSection) return;
    const ok = printRecipeMenu({
      mode: "CARTE",
      groupedSections: [activeSection],
      groupBy,
      activeFiltersLabel: `Chapter ${String(safeIdx + 1).padStart(2, "0")} • ${activeSection.groupName}`,
    });
    if (!ok) {
      toast.error("Please allow popups to open the print preview.");
    }
  };

  const handleMobileTouchStart = (e) => {
    if (mobileScreen !== "PAGE" || totalTabs <= 1) return;
    const touch = e.touches[0];
    touchStartXRef.current = touch.clientX;
    touchStartYRef.current = touch.clientY;
  };

  const handleMobileTouchEnd = (e) => {
    if (
      mobileScreen !== "PAGE" ||
      touchStartXRef.current === null ||
      touchStartYRef.current === null ||
      totalTabs <= 1
    ) {
      return;
    }

    const touch = e.changedTouches[0];
    const deltaX = touchStartXRef.current - touch.clientX;
    const deltaY = Math.abs(touchStartYRef.current - touch.clientY);

    touchStartXRef.current = null;
    touchStartYRef.current = null;

    if (Math.abs(deltaX) < 48 || deltaY > Math.abs(deltaX) * 0.75) return;

    if (deltaX > 0) {
      triggerPageTurn(safeIdx + 1, "next");
    } else {
      triggerPageTurn(safeIdx - 1, "prev");
    }
  };

  const getHorizontalFlipStyle = (perspectivePx = 1800) => {
    if (!flipState) {
      return {
        transform: `perspective(${perspectivePx}px) rotateY(0deg)`,
        opacity: 1,
        transition: `transform 160ms cubic-bezier(0.22, 1, 0.36, 1), opacity 160ms ease`,
      };
    }

    const { direction, phase, stepMs } = flipState;
    const angle =
      phase === "out"
        ? direction === "next"
          ? -28
          : 24
        : direction === "next"
        ? 24
        : -28;

    return {
      transform: `perspective(${perspectivePx}px) rotateY(${angle}deg)`,
      opacity: phase === "out" ? 0.14 : 0.32,
      transition: `transform ${stepMs}ms cubic-bezier(0.4, 0, 0.2, 1), opacity ${stepMs}ms ease`,
    };
  };

  const renderDishRow = (item) => (
    <article
      key={item._id}
      className="group flex items-start sm:items-center justify-between gap-2.5 py-2.5 px-2 -mx-2 rounded-[0.48em] border-b border-[var(--chef-border-subtle)] last:border-b-0 hover:bg-[var(--chef-surface-warm)]/70 transition-colors"
    >
      <div className="min-w-0 flex-1">
        <button
          type="button"
          onClick={() => onOpenDetails(item._id)}
          className={`text-left font-semibold text-[14px] text-[var(--chef-ink)] hover:text-[var(--chef-accent-text)] transition-colors leading-snug cursor-pointer rounded-[0.3em] ${FOCUS_RING}`}
        >
          <span>{item.title}</span>
          {renderDietaryCodes(item)}
          {item.video?.embedUrl && (
            <Play
              size={10}
              fill="currentColor"
              aria-label="Includes video"
              className="inline text-[var(--chef-accent-text)] ml-1.5 align-middle"
            />
          )}
        </button>

        <div className="sm:hidden mt-0.5 text-[11px] font-medium text-[var(--chef-ink-muted)]">
          {groupBy !== "CUISINE" && item.cuisine ? `${item.cuisine} · ` : ""}
          {item.courseType || "Main"}
        </div>
      </div>

      <div className="flex items-center gap-2 shrink-0 pt-0.5 sm:pt-0">
        <span className="hidden sm:inline text-[11px] font-medium text-[var(--chef-ink-muted)]">
          {groupBy !== "CUISINE" && item.cuisine ? `${item.cuisine} · ` : ""}
          {item.courseType || "Main"}
        </span>

        <span className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--chef-ink-muted)] tabular-nums">
          <Clock
            size={11}
            aria-hidden="true"
            className="text-[var(--chef-accent-text)]"
          />
          <span>{formatDurationCompact(item)}</span>
        </span>

        <button
          type="button"
          onClick={(e) => onOpenCookMode(e, item._id)}
          className={`inline-flex items-center gap-1 min-h-7 px-2.5 rounded-[0.42em] border border-[var(--chef-border)] bg-[var(--chef-surface)] hover:bg-[var(--chef-ink)] hover:text-[var(--chef-bg)] hover:border-[var(--chef-ink)] text-[11px] font-semibold text-[var(--chef-ink)] transition-colors cursor-pointer ${FOCUS_RING}`}
          title={`Launch Cook Mode for ${item.title}`}
          aria-label={`Cook ${item.title}`}
        >
          <Flame size={11} aria-hidden="true" />
          <span>Cook</span>
        </button>
      </div>
    </article>
  );

  const renderChapterDishes = (section, isCompactShortChapter = false) => {
    if (!section) return null;
    const subGroups = buildSubGroups(section.items, groupBy, section.groupName);

    return (
      <div className="space-y-5">
        {subGroups.map(({ subGroupName, items: subItems }, idx) => (
          <div key={subGroupName || idx}>
            {subGroupName && (
              <div className="flex items-center justify-between gap-2 pb-1.5 mb-1.5 border-b border-dashed border-[var(--chef-border)]">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-[var(--chef-accent-text)]">
                  {subGroupName}
                </span>
                <span className="text-[11px] font-semibold text-[var(--chef-ink-muted)] tabular-nums">
                  {String(subItems.length).padStart(2, "0")}
                </span>
              </div>
            )}

            <div
              className={
                isCompactShortChapter
                  ? "max-w-2xl"
                  : "grid grid-cols-1 md:grid-cols-2 gap-x-8 xl:gap-x-12"
              }
            >
              {subItems.map((item) => renderDishRow(item))}
            </div>
          </div>
        ))}

        {isCompactShortChapter && section.items.length > 0 && (
          <div className="max-w-2xl pt-6 flex items-center gap-3 text-[11px] font-semibold tracking-wider text-[var(--chef-ink-muted)]">
            <span className="h-px flex-1 bg-[var(--chef-border-subtle)]" />
            <span>शाही रसोई · Finis</span>
            <span className="h-px flex-1 bg-[var(--chef-border-subtle)]" />
          </div>
        )}
      </div>
    );
  };

  const prevChapterName =
    groupedSections[(safeIdx - 1 + totalTabs) % totalTabs]?.groupName;
  const nextChapterName =
    groupedSections[(safeIdx + 1) % totalTabs]?.groupName;
  const isShortChapter = (activeSection?.items?.length || 0) <= 5;

  return (
    <>
      <style
        dangerouslySetInnerHTML={{
          __html: `
            .no-scrollbar::-webkit-scrollbar { display: none; }
            .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
          `,
        }}
      />

      <div className="w-full">
        {/* ================================================================= */}
        {/* MOBILE BOUND FOLIO BOOK (< md)                                    */}
        {/* ================================================================= */}
        <div className="md:hidden">
          <div
            onTouchStart={handleMobileTouchStart}
            onTouchEnd={handleMobileTouchEnd}
            className="rounded-[0.75em] overflow-hidden border border-[var(--chef-border)] bg-[var(--chef-surface)] shadow-[0_14px_34px_rgba(18,14,12,0.08)] relative touch-pan-y"
          >
            {/* Top-Edge Chapter Progress Hairline */}
            <div className="h-[2.5px] w-full bg-[var(--chef-surface-warm)]">
              <div
                className="h-full bg-[var(--chef-accent-text)] transition-all duration-300"
                style={{ width: `${progressPercent}%` }}
              />
            </div>

            <div className="flex overflow-hidden">
              {/* Left 4-Hole Silk Stab-Binding Spine */}
              <div className="w-5 shrink-0 bg-[var(--chef-surface-warm)] border-r border-[var(--chef-border-subtle)] flex flex-col justify-between py-9 items-center relative">
                <div
                  aria-hidden="true"
                  className="absolute inset-y-7 left-1/2 -translate-x-1/2 w-[1.5px] bg-[var(--chef-accent-text)]/70"
                />
                {[0, 1, 2, 3].map((hole) => (
                  <span
                    key={hole}
                    className="relative z-10 w-3 h-[2.5px] bg-[var(--chef-accent-text)]"
                  />
                ))}
              </div>

              {/* Mobile Page Body */}
              <div className="flex-1 min-w-0 overflow-hidden">
                {mobileScreen === "INDEX" ? (
                  <div className="p-4 space-y-3 h-[540px] flex flex-col">
                    <div className="flex items-center justify-between pb-3 border-b-2 border-[var(--chef-ink)] shrink-0">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-semibold text-[var(--chef-accent-text)]">
                          शाही रसोई
                        </span>
                        <h2
                          style={{
                            fontFamily:
                              '"Bricolage Grotesque", system-ui, sans-serif',
                            fontWeight: 575,
                          }}
                          className="text-base text-[var(--chef-ink)]"
                        >
                          Chapters
                        </h2>
                      </div>
                      <span className="text-xs font-semibold text-[var(--chef-ink-muted)] tabular-nums">
                        {totalTabs} {totalTabs === 1 ? "Chapter" : "Chapters"}
                      </span>
                    </div>

                    <div className="flex-1 min-h-0 overflow-y-auto no-scrollbar divide-y divide-[var(--chef-border-subtle)]">
                      {groupedSections.map((sec, idx) => {
                        const isCurrent = idx === safeIdx;
                        return (
                          <button
                            key={sec.groupName}
                            type="button"
                            onClick={() => handleSelectChapter(idx)}
                            className={`w-full py-3 px-2.5 rounded-[0.42em] flex items-center justify-between gap-3 text-left transition-colors cursor-pointer ${FOCUS_RING} ${
                              isCurrent
                                ? "bg-[var(--chef-accent-glow)] text-[var(--chef-accent-text)] font-semibold"
                                : "hover:bg-[var(--chef-surface-warm)] text-[var(--chef-ink)]"
                            }`}
                          >
                            <div className="flex items-baseline gap-2.5 min-w-0">
                              <span className="text-xs font-semibold text-[var(--chef-accent-text)] shrink-0 tabular-nums">
                                {String(idx + 1).padStart(2, "0")}.
                              </span>
                              <span className="text-[13.5px] font-semibold truncate">
                                {sec.groupName}
                              </span>
                            </div>
                            <div className="flex items-center gap-1.5 shrink-0 text-xs text-[var(--chef-ink-muted)]">
                              <span className="tabular-nums">
                                {sec.items.length}
                              </span>
                              <ChevronRight
                                size={14}
                                aria-hidden="true"
                                className="text-[var(--chef-accent-text)]"
                              />
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ) : (
                  <div
                    style={{
                      ...getHorizontalFlipStyle(1400),
                      transformOrigin: "left center",
                    }}
                    className="p-4 h-[540px] flex flex-col justify-between bg-[var(--chef-surface)]"
                  >
                    {/* Chapter Header */}
                    <div className="pb-3 mb-2 border-b-2 border-[var(--chef-ink)] shrink-0">
                      <div className="flex items-center gap-1.5 text-[11px] font-semibold text-[var(--chef-accent-text)]">
                        <span>शाही रसोई</span>
                        <span aria-hidden="true">·</span>
                        <span className="tabular-nums">
                          Page {String(safeIdx + 1).padStart(2, "0")} of{" "}
                          {String(totalTabs).padStart(2, "0")}
                        </span>
                      </div>
                      <h2
                        style={{
                          fontFamily:
                            '"Bricolage Grotesque", system-ui, sans-serif',
                          fontWeight: 575,
                          letterSpacing: "-0.02em",
                        }}
                        className="text-lg text-[var(--chef-ink)] truncate mt-0.5"
                      >
                        {activeSection?.groupName}
                      </h2>
                    </div>

                    {/* Scrollable Dish List */}
                    <div
                      ref={mobileScrollRef}
                      className="flex-1 min-h-0 overflow-y-auto no-scrollbar pr-0.5"
                    >
                      {renderChapterDishes(activeSection, false)}
                    </div>

                    {/* Bottom Thumb-Zone Controls: Prev / Chapters / Next */}
                    <div className="pt-2.5 mt-2 border-t border-[var(--chef-border-subtle)] flex items-center justify-between gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => triggerPageTurn(safeIdx - 1, "prev")}
                        disabled={totalTabs <= 1}
                        aria-label="Previous chapter"
                        className={`h-10 px-2.5 rounded-[0.48em] border border-[var(--chef-border)] bg-[var(--chef-surface)] hover:bg-[var(--chef-surface-warm)] disabled:opacity-40 text-xs font-semibold text-[var(--chef-ink)] inline-flex items-center gap-1 cursor-pointer ${FOCUS_RING}`}
                      >
                        <ChevronLeft size={14} aria-hidden="true" />
                        <span>Prev</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setMobileScreen("INDEX")}
                        className={`h-10 px-3 rounded-[0.48em] border border-[var(--chef-border)] bg-[var(--chef-surface-warm)] hover:bg-[var(--chef-surface-warm-hover)] text-xs font-semibold text-[var(--chef-ink)] inline-flex items-center gap-1.5 cursor-pointer ${FOCUS_RING}`}
                      >
                        <List
                          size={13}
                          aria-hidden="true"
                          className="text-[var(--chef-accent-text)]"
                        />
                        <span>Chapters</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => triggerPageTurn(safeIdx + 1, "next")}
                        disabled={totalTabs <= 1}
                        aria-label="Next chapter"
                        className={`h-10 px-2.5 rounded-[0.48em] border border-[var(--chef-border)] bg-[var(--chef-surface)] hover:bg-[var(--chef-surface-warm)] disabled:opacity-40 text-xs font-semibold text-[var(--chef-ink)] inline-flex items-center gap-1 cursor-pointer ${FOCUS_RING}`}
                      >
                        <span>Next</span>
                        <ChevronRight size={14} aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* Layered Right Paper Edges */}
              <div
                aria-hidden="true"
                className="flex shrink-0 border-l border-[var(--chef-border-subtle)]"
              >
                <div className="w-[2.5px] h-full bg-[var(--chef-surface-warm)] border-r border-[var(--chef-border-subtle)]" />
                <div className="w-[2.5px] h-full bg-[var(--chef-surface-warm-hover)]" />
              </div>
            </div>
          </div>
        </div>

        {/* ================================================================= */}
        {/* DESKTOP & TABLET: INTEGRATED FOLIO BOOK (md+)                     */}
        {/* ================================================================= */}
        <div className="hidden md:block">
          <div
            onWheel={handleDesktopWheel}
            className="relative h-[660px] rounded-[0.75em] border border-[var(--chef-border)] bg-[var(--chef-surface)] shadow-[0_18px_48px_rgba(18,14,12,0.08)] flex overflow-hidden"
          >
            {/* Clickable Left 4-Hole Silk Stab-Binding Spine -> Previous Page */}
            <button
              type="button"
              onClick={() => triggerPageTurn(safeIdx - 1, "prev")}
              disabled={totalTabs <= 1}
              title={`Previous Chapter: ${prevChapterName || ""}`}
              aria-label="Previous Chapter"
              className={`w-10 shrink-0 bg-[var(--chef-surface-warm)] hover:bg-[var(--chef-accent-glow)] border-r border-[var(--chef-border-subtle)] flex flex-col justify-between py-11 items-center relative transition-colors cursor-pointer disabled:cursor-default group ${FOCUS_RING}`}
            >
              <div
                aria-hidden="true"
                className="absolute inset-y-9 left-1/2 -translate-x-1/2 w-[2px] bg-[var(--chef-accent-text)]/75"
              />
              {[0, 1, 2, 3].map((hole) => (
                <div
                  key={hole}
                  className="relative z-10 w-6 h-[3px] bg-[var(--chef-accent-text)] group-hover:scale-x-110 transition-transform"
                />
              ))}
            </button>

            {/* Left Chapter Index Rail */}
            <aside className="flex flex-col overflow-y-auto no-scrollbar w-64 shrink-0 bg-[var(--chef-surface-warm)] p-3 gap-1">
              <div className="flex items-center justify-between px-2.5 py-2 mb-1 border-b border-[var(--chef-border-subtle)] text-xs font-semibold text-[var(--chef-accent-text)] shrink-0">
                <span className="flex items-center gap-1.5">
                  <BookOpen size={13} aria-hidden="true" />
                  <span>शाही रसोई · Chapters</span>
                </span>
                <span className="tabular-nums">
                  {String(totalTabs).padStart(2, "0")}
                </span>
              </div>

              {groupedSections.map((sec, idx) => {
                const active = idx === safeIdx;
                return (
                  <button
                    key={sec.groupName}
                    type="button"
                    onClick={() => handleSelectChapter(idx)}
                    className={`px-3 py-2 rounded-[0.48em] text-left text-[13px] transition-colors cursor-pointer shrink-0 flex items-center justify-between gap-2 ${FOCUS_RING} ${
                      active
                        ? "bg-[var(--chef-surface)] border border-[var(--chef-border-subtle)] text-[var(--chef-ink)] font-semibold shadow-2xs"
                        : "text-[var(--chef-ink-muted)] hover:text-[var(--chef-ink)] hover:bg-[var(--chef-surface)]/60 font-medium"
                    }`}
                  >
                    <span className="truncate">{sec.groupName}</span>
                    <span className="tabular-nums text-[11px] opacity-80 shrink-0">
                      {String(sec.items.length).padStart(2, "0")}
                    </span>
                  </button>
                );
              })}
            </aside>

            {/* Center Binding Gutter */}
            <div
              aria-hidden="true"
              className="w-6 shrink-0 bg-gradient-to-r from-stone-900/[0.08] via-stone-900/[0.02] to-transparent border-l border-[var(--chef-border-subtle)]"
            />

            {/* Right Folio Leaf */}
            <div className="flex-1 min-w-0 flex flex-col relative bg-[var(--chef-surface)]">
              <div className="h-[2.5px] w-full bg-[var(--chef-surface-warm)] shrink-0">
                <div
                  className="h-full bg-[var(--chef-accent-text)] transition-all duration-300"
                  style={{ width: `${progressPercent}%` }}
                />
              </div>

              <div
                style={{
                  ...getHorizontalFlipStyle(1800),
                  transformOrigin: "left center",
                }}
                className="flex-1 min-h-0 p-7 pl-4 flex flex-col"
              >
                {/* Chapter Header */}
                <div className="flex items-center justify-between gap-3 pb-3.5 mb-4 border-b-2 border-[var(--chef-ink)] shrink-0">
                  <div className="flex items-baseline gap-3 min-w-0">
                    <h2
                      style={{
                        fontFamily:
                          '"Bricolage Grotesque", system-ui, sans-serif',
                        fontWeight: 575,
                        letterSpacing: "-0.025em",
                      }}
                      className="text-2xl text-[var(--chef-ink)] truncate"
                    >
                      {activeSection?.groupName}
                    </h2>
                    <span className="text-xs font-semibold text-[var(--chef-accent-text)] shrink-0 tabular-nums">
                      {String(activeSection?.items.length || 0).padStart(2, "0")}{" "}
                      Selections
                    </span>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={handleCopyChapter}
                      className={`h-8 px-2.5 rounded-[0.48em] border border-[var(--chef-border)] bg-[var(--chef-surface)] hover:bg-[var(--chef-surface-warm)] text-[var(--chef-ink)] text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer transition-colors ${FOCUS_RING}`}
                      title="Copy Chapter Dishes"
                    >
                      {copiedChapter ? (
                        <>
                          <Check
                            size={12}
                            aria-hidden="true"
                            className="text-emerald-700"
                          />
                          <span>Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy
                            size={12}
                            aria-hidden="true"
                            className="text-[var(--chef-accent-text)]"
                          />
                          <span>Copy</span>
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={handlePrintChapter}
                      className={`h-8 px-2.5 rounded-[0.48em] border border-[var(--chef-border)] bg-[var(--chef-surface)] hover:bg-[var(--chef-surface-warm)] text-[var(--chef-ink)] text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer transition-colors ${FOCUS_RING}`}
                      title="Print Chapter Sheet"
                    >
                      <Printer
                        size={12}
                        aria-hidden="true"
                        className="text-[var(--chef-accent-text)]"
                      />
                      <span>Print</span>
                    </button>

                    {totalTabs > 1 && (
                      <>
                        <span className="text-xs font-semibold text-[var(--chef-ink-muted)] tabular-nums mx-1">
                          {String(safeIdx + 1).padStart(2, "0")} /{" "}
                          {String(totalTabs).padStart(2, "0")}
                        </span>
                        <button
                          type="button"
                          onClick={() => triggerPageTurn(safeIdx - 1, "prev")}
                          className={`h-8 px-2.5 rounded-[0.48em] border border-[var(--chef-border)] bg-[var(--chef-surface)] hover:bg-[var(--chef-surface-warm)] text-[var(--chef-ink)] text-xs font-semibold inline-flex items-center gap-1 cursor-pointer transition-colors ${FOCUS_RING}`}
                          title="Previous Chapter (Left Arrow)"
                        >
                          <ChevronLeft size={13} aria-hidden="true" />
                          <span>Prev</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => triggerPageTurn(safeIdx + 1, "next")}
                          className={`h-8 px-2.5 rounded-[0.48em] border border-[var(--chef-border)] bg-[var(--chef-surface)] hover:bg-[var(--chef-surface-warm)] text-[var(--chef-ink)] text-xs font-semibold inline-flex items-center gap-1 cursor-pointer transition-colors ${FOCUS_RING}`}
                          title="Next Chapter (Right Arrow)"
                        >
                          <span>Next</span>
                          <ChevronRight size={13} aria-hidden="true" />
                        </button>
                      </>
                    )}
                  </div>
                </div>

                {/* Scrollable Dish List */}
                <div className="flex-1 min-h-0 overflow-y-auto no-scrollbar pr-1">
                  {renderChapterDishes(activeSection, isShortChapter)}
                </div>

                {/* Bottom Folio Stamp */}
                <div className="pt-3 mt-3 border-t border-[var(--chef-border-subtle)] flex items-center justify-between gap-2 shrink-0 text-[11px] font-medium text-[var(--chef-ink-muted)]">
                  <span>Shahi Rasoi · Kitchen Folio</span>
                  <span>Click page edges · Swipe · ← / → keys</span>
                </div>
              </div>
            </div>

            {/* Layered Right Outer Paper Edges -> Next Page */}
            <button
              type="button"
              onClick={() => triggerPageTurn(safeIdx + 1, "next")}
              disabled={totalTabs <= 1}
              title={`Next Chapter: ${nextChapterName || ""}`}
              aria-label="Next Chapter"
              className={`flex shrink-0 border-l border-[var(--chef-border-subtle)] hover:brightness-95 transition-all cursor-pointer disabled:cursor-default group ${FOCUS_RING}`}
            >
              <div className="w-[3.5px] h-full bg-[var(--chef-surface-warm)] border-r border-[var(--chef-border-subtle)] group-hover:bg-[var(--chef-accent-glow)] transition-colors" />
              <div className="w-[3.5px] h-full bg-[var(--chef-surface-warm-hover)] border-r border-[var(--chef-border-subtle)]" />
              <div className="w-[3.5px] h-full bg-[var(--chef-bg)] border-r border-[var(--chef-border-subtle)]" />
              <div className="w-[3.5px] h-full bg-[var(--chef-surface-warm-hover)]" />
            </button>
          </div>
        </div>
      </div>
    </>
  );
};

export default BookMenuView;
