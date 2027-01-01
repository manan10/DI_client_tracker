import React, { useState, useEffect, useMemo } from "react";
import {
  Flame,
  Play,
  ChevronDown,
  ChevronUp,
  Printer,
} from "lucide-react";
import {
  slugifySection,
  getDishSubtext,
  formatDurationCompact,
  renderDietaryCodes,
  buildSubGroups,
} from "./recipeMenuUtils";
import { printRecipeMenu } from "./printMenuUtils";
import { toast } from "sonner";

const FOCUS_RING =
  "focus-visible:outline-2 focus-visible:outline-[var(--chef-ink)] focus-visible:outline-offset-2";

const getColumnCount = (width) => {
  if (width >= 1536) return 4; // 2xl
  if (width >= 1280) return 3; // xl
  if (width >= 768) return 2; // md
  return 1;
};

const BistroMenuView = ({
  groupedSections,
  collapsedSections,
  onToggleSection,
  onOpenDetails,
  onOpenCookMode,
  groupBy,
  activeFiltersLabel,
}) => {
  const [columnCount, setColumnCount] = useState(() =>
    typeof window !== "undefined" ? getColumnCount(window.innerWidth) : 3
  );

  useEffect(() => {
    const handleResize = () => {
      setColumnCount(getColumnCount(window.innerWidth));
    };
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  // Balanced Left-to-Right Masonry Distribution
  const masonryColumns = useMemo(() => {
    if (groupedSections.length <= 1) return [groupedSections];

    const effectiveCols = Math.min(columnCount, groupedSections.length);
    const cols = Array.from({ length: effectiveCols }, () => []);
    const colWeights = new Array(effectiveCols).fill(0);

    groupedSections.forEach((sec) => {
      const isCollapsed = Boolean(collapsedSections[sec.groupName]);
      const subGroups = buildSubGroups(sec.items, groupBy, sec.groupName);
      const subHeaderCount = subGroups.filter((sg) => sg.subGroupName).length;
      const weight = isCollapsed
        ? 2
        : 3 + sec.items.length * 2.2 + subHeaderCount * 1.1;

      let shortestColIdx = 0;
      for (let i = 1; i < effectiveCols; i++) {
        if (colWeights[i] < colWeights[shortestColIdx]) {
          shortestColIdx = i;
        }
      }

      cols[shortestColIdx].push(sec);
      colWeights[shortestColIdx] += weight;
    });

    return cols;
  }, [groupedSections, collapsedSections, columnCount, groupBy]);

  const handlePrintBistro = () => {
    const ok = printRecipeMenu({
      mode: "BISTRO",
      groupedSections,
      groupBy,
      activeFiltersLabel,
    });
    if (!ok) {
      toast.error("Please allow popups to open the print preview.");
    }
  };

  const renderDishCard = (item, isSingleSection) => (
    <article
      key={item._id}
      className={`group transition-colors hover:bg-[var(--chef-surface-warm)]/60 ${
        isSingleSection
          ? "py-2.5 px-3 border-b border-[var(--chef-border-subtle)]"
          : "py-2.5 px-1.5 -mx-1.5"
      }`}
    >
      {/* Line 1: Dish Title + Dietary + Video | Editorial Time + Quiet Cook Trigger */}
      <div className="flex items-baseline justify-between gap-2.5">
        <div className="min-w-0 flex-1">
          <button
            type="button"
            onClick={() => onOpenDetails(item._id)}
            className={`text-left font-semibold text-[14px] text-[var(--chef-ink)] hover:text-[var(--chef-accent-text)] transition-colors leading-snug cursor-pointer ${FOCUS_RING}`}
          >
            <span>{item.title}</span>
            {renderDietaryCodes(item)}
            {item.video?.embedUrl && (
              <Play
                size={9}
                fill="currentColor"
                aria-label="Includes video"
                className="inline text-[var(--chef-accent-text)] ml-1.5 align-middle"
              />
            )}
          </button>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <span className="text-xs font-semibold text-[var(--chef-ink-muted)] tabular-nums">
            {formatDurationCompact(item)}
          </span>

          <button
            type="button"
            onClick={(e) => onOpenCookMode(e, item._id)}
            className={`inline-flex items-center gap-1 min-h-7 px-2 rounded-[0.35em] text-[11px] font-semibold text-[var(--chef-accent-text)] hover:bg-[var(--chef-accent-glow)] transition-colors cursor-pointer ${FOCUS_RING}`}
            title={`Launch Cook Mode for ${item.title}`}
            aria-label={`Cook ${item.title}`}
          >
            <Flame size={11} aria-hidden="true" />
            <span>Cook</span>
          </button>
        </div>
      </div>

      {/* Line 2: Menu Description + Course/Cuisine Tag */}
      <div className="flex items-baseline justify-between gap-2 mt-0.5 text-xs text-[var(--chef-ink-muted)]">
        <p className="truncate leading-snug italic">{getDishSubtext(item)}</p>
        <span className="text-[11px] text-[var(--chef-ink-muted)] shrink-0">
          {groupBy !== "CUISINE" && item.cuisine ? `${item.cuisine} · ` : ""}
          {item.courseType || "Main"}
        </span>
      </div>
    </article>
  );

  const renderSectionCard = ({ groupName, items }) => {
    const isCollapsed = Boolean(collapsedSections[groupName]);
    const subGroups = buildSubGroups(items, groupBy, groupName);
    const hasMultipleSubGroups = subGroups.some((sg) => sg.subGroupName);
    const isSingleSection = groupedSections.length === 1;
    const sectionSlug = slugifySection(groupName);
    const bodyId = `${sectionSlug}-body`;

    return (
      <section
        id={sectionSlug}
        key={groupName}
        className="scroll-mt-20 border border-[var(--chef-ink)]/75 bg-[var(--chef-surface)] p-4 sm:p-5"
      >
        {/* Crisp Printed Bistro Course Header */}
        <button
          type="button"
          onClick={() => onToggleSection(groupName)}
          aria-expanded={!isCollapsed}
          aria-controls={bodyId}
          className={`w-full text-left flex items-center justify-between gap-2.5 cursor-pointer group ${FOCUS_RING} ${
            isCollapsed
              ? ""
              : "border-b-2 border-[var(--chef-ink)] pb-2.5 mb-3"
          }`}
        >
          <h2
            style={{
              fontFamily: '"Bricolage Grotesque", system-ui, sans-serif',
              fontWeight: 575,
              letterSpacing: "-0.02em",
            }}
            className="text-lg sm:text-xl text-[var(--chef-ink)] group-hover:text-[var(--chef-accent-text)] transition-colors leading-tight"
          >
            {groupName}
          </h2>
          <div className="flex items-center gap-2 shrink-0 text-[var(--chef-ink-muted)]">
            <span className="text-xs font-semibold tabular-nums">
              {String(items.length).padStart(2, "0")}
            </span>
            {isCollapsed ? (
              <ChevronDown size={14} aria-hidden="true" />
            ) : (
              <ChevronUp size={14} aria-hidden="true" />
            )}
          </div>
        </button>

        {/* Dish List */}
        {!isCollapsed && (
          <div
            id={bodyId}
            className={hasMultipleSubGroups ? "space-y-4" : ""}
          >
            {subGroups.map(({ subGroupName, items: subItems }, idx) => (
              <div key={subGroupName || idx}>
                {subGroupName && (
                  <div className="flex items-center justify-between gap-2 pb-1 mb-1.5 border-b border-dashed border-[var(--chef-border)]">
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
                    isSingleSection
                      ? "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4 gap-x-6 gap-y-1"
                      : "divide-y divide-[var(--chef-border-subtle)]"
                  }
                >
                  {subItems.map((item) =>
                    renderDishCard(item, isSingleSection)
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    );
  };

  return (
    <div className="space-y-4">
      {/* Edition Action Strip */}
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-medium text-[var(--chef-ink-muted)] truncate">
          Bistro Edition · {groupedSections.length}{" "}
          {groupedSections.length === 1 ? "Course Box" : "Course Boxes"}
        </span>

        <button
          type="button"
          onClick={handlePrintBistro}
          className={`h-9 px-3 rounded-[0.48em] border border-[var(--chef-border)] bg-[var(--chef-surface)] hover:bg-[var(--chef-surface-warm)] text-[var(--chef-ink)] text-xs font-semibold transition-colors cursor-pointer inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 ${FOCUS_RING}`}
          title="Print Bistro Menu Sheet"
        >
          <Printer
            size={13}
            aria-hidden="true"
            className="text-[var(--chef-accent-text)] shrink-0"
          />
          <span>Print Menu</span>
        </button>
      </div>

      {/* Balanced Multi-Column Masonry Grid */}
      {groupedSections.length === 1 ? (
        <div className="w-full">{renderSectionCard(groupedSections[0])}</div>
      ) : (
        <div className="flex items-start gap-4 sm:gap-5">
          {masonryColumns.map((colSections, colIdx) => (
            <div
              key={colIdx}
              className="flex-1 min-w-0 flex flex-col gap-4 sm:gap-5"
            >
              {colSections.map((sec) => renderSectionCard(sec))}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default BistroMenuView;
