import React, { useState } from "react";
import {
  Flame,
  Play,
  ChevronDown,
  ChevronUp,
  Printer,
  Copy,
  Check,
} from "lucide-react";
import {
  slugifySection,
  formatDurationCompact,
  renderDietaryCodes,
  buildSubGroups,
} from "./recipeMenuUtils";
import { printRecipeMenu } from "./printMenuUtils";
import { toast } from "sonner";

const FOCUS_RING =
  "focus-visible:outline-2 focus-visible:outline-[var(--chef-ink)] focus-visible:outline-offset-2";

const CarteMenuView = ({
  groupedSections,
  collapsedSections,
  onToggleSection,
  onOpenDetails,
  onOpenCookMode,
  groupBy,
  activeFiltersLabel,
}) => {
  const [copied, setCopied] = useState(false);

  const handlePrintCarte = () => {
    const ok = printRecipeMenu({
      mode: "CARTE",
      groupedSections,
      groupBy,
      activeFiltersLabel,
    });
    if (!ok) {
      toast.error("Please allow popups to open the print preview.");
    }
  };

  const handleCopyMenuText = async () => {
    const formattedText = groupedSections
      .map(({ groupName, items }) => {
        const subGroups = buildSubGroups(items, groupBy, groupName);
        const hasSubGroups = subGroups.some((sg) => sg.subGroupName);

        if (!hasSubGroups) {
          const titles = items.map((item) => `- ${item.title}`).join("\n");
          return `${groupName}\n${titles}`;
        }

        const subBlocks = subGroups
          .map(({ subGroupName, items: subItems }) => {
            const titles = subItems
              .map((item) => `  - ${item.title}`)
              .join("\n");
            return subGroupName ? `  [${subGroupName}]\n${titles}` : titles;
          })
          .join("\n");

        return `${groupName}\n${subBlocks}`;
      })
      .join("\n\n");

    try {
      await navigator.clipboard.writeText(formattedText);
      setCopied(true);
      toast.success("Menu copied to clipboard");
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("Failed to copy menu to clipboard");
    }
  };

  const renderDishRow = (item) => (
    <article
      key={item._id}
      className="group py-2.5 sm:py-3 px-2 -mx-2 border-b border-[var(--chef-border-subtle)] last:border-b-0 hover:bg-[var(--chef-surface-warm)]/60 transition-colors"
    >
      <div className="flex items-baseline justify-between gap-3">
        {/* Left: Dish Title + Dietary Flags + Video Indicator */}
        <div className="min-w-0 flex-1">
          <button
            type="button"
            onClick={() => onOpenDetails(item._id)}
            className={`text-left font-semibold text-[14px] sm:text-[15px] text-[var(--chef-ink)] hover:text-[var(--chef-accent-text)] transition-colors leading-snug cursor-pointer ${FOCUS_RING}`}
          >
            <span>{item.title}</span>
            {renderDietaryCodes(item)}
            {item.video?.embedUrl && (
              <Play
                size={9}
                fill="currentColor"
                aria-label="Includes video"
                className="inline text-[var(--chef-accent-text)] ml-1.5 shrink-0 align-middle"
              />
            )}
          </button>

          {/* Mobile-Only Course/Cuisine Tag */}
          <div className="sm:hidden mt-0.5 text-[11px] text-[var(--chef-ink-muted)]">
            {groupBy !== "CUISINE" && item.cuisine ? `${item.cuisine} · ` : ""}
            {item.courseType || "Main"}
          </div>
        </div>

        {/* Right: Course/Cuisine Tag + Plain Duration + Quiet Cook Trigger */}
        <div className="flex items-baseline gap-2.5 sm:gap-3.5 shrink-0">
          <span className="hidden sm:inline text-[11px] text-[var(--chef-ink-muted)]">
            {groupBy !== "CUISINE" && item.cuisine ? `${item.cuisine} · ` : ""}
            {item.courseType || "Main"}
          </span>

          <span className="text-xs font-semibold text-[var(--chef-ink)] tabular-nums">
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
    </article>
  );

  return (
    <div className="w-full space-y-5">
      {/* Edition Action Strip with Copy & Print Triggers */}
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-medium text-[var(--chef-ink-muted)] truncate">
          Chef&apos;s Tasting Carte · {groupedSections.length}{" "}
          {groupedSections.length === 1 ? "Chapter" : "Chapters"}
        </span>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleCopyMenuText}
            className={`h-9 px-3 rounded-[0.48em] border border-[var(--chef-border)] bg-[var(--chef-surface)] hover:bg-[var(--chef-surface-warm)] text-[var(--chef-ink)] text-xs font-semibold transition-colors cursor-pointer inline-flex items-center gap-1.5 whitespace-nowrap ${FOCUS_RING}`}
            title="Copy Group Names and Dish Titles"
          >
            {copied ? (
              <>
                <Check
                  size={13}
                  aria-hidden="true"
                  className="text-emerald-700 shrink-0"
                />
                <span>Copied</span>
              </>
            ) : (
              <>
                <Copy
                  size={13}
                  aria-hidden="true"
                  className="text-[var(--chef-accent-text)] shrink-0"
                />
                <span>Copy</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={handlePrintCarte}
            className={`h-9 px-3 rounded-[0.48em] border border-[var(--chef-border)] bg-[var(--chef-surface)] hover:bg-[var(--chef-surface-warm)] text-[var(--chef-ink)] text-xs font-semibold transition-colors cursor-pointer inline-flex items-center gap-1.5 whitespace-nowrap ${FOCUS_RING}`}
            title="Print Chef's Tasting Carte"
          >
            <Printer
              size={13}
              aria-hidden="true"
              className="text-[var(--chef-accent-text)] shrink-0"
            />
            <span>Print</span>
          </button>
        </div>
      </div>

      {/* Open 2-Column Printed Carte Sheet (Directly on Paper, No SaaS Cards) */}
      <div
        className={
          groupedSections.length === 1
            ? "w-full"
            : "columns-1 lg:columns-2 gap-x-14 xl:gap-x-20"
        }
      >
        {groupedSections.map(({ groupName, items }) => {
          const isCollapsed = Boolean(collapsedSections[groupName]);
          const subGroups = buildSubGroups(items, groupBy, groupName);
          const hasMultipleSubGroups = subGroups.some((sg) => sg.subGroupName);
          const sectionSlug = slugifySection(groupName);
          const bodyId = `${sectionSlug}-carte-body`;

          return (
            <section
              id={sectionSlug}
              key={groupName}
              className="break-inside-avoid-column mb-7 sm:mb-10 last:mb-0 scroll-mt-20"
            >
              <button
                type="button"
                onClick={() => onToggleSection(groupName)}
                aria-expanded={!isCollapsed}
                aria-controls={bodyId}
                className={`w-full flex items-baseline justify-between gap-2.5 pb-2.5 mb-2 border-b-2 border-[var(--chef-ink)] text-left cursor-pointer group ${FOCUS_RING}`}
              >
                <div className="flex items-baseline gap-2 min-w-0">
                  <span className="text-[var(--chef-accent-text)] text-xs font-semibold shrink-0">
                    शाही रसोई
                  </span>
                  <span
                    aria-hidden="true"
                    className="text-[var(--chef-ink-muted)] shrink-0"
                  >
                    ·
                  </span>
                  <h2
                    style={{
                      fontFamily:
                        '"Bricolage Grotesque", system-ui, sans-serif',
                      fontWeight: 575,
                      letterSpacing: "-0.02em",
                    }}
                    className="text-lg sm:text-xl text-[var(--chef-ink)] group-hover:text-[var(--chef-accent-text)] transition-colors truncate"
                  >
                    {groupName}
                  </h2>
                </div>
                <div className="flex items-center gap-1.5 text-xs font-semibold text-[var(--chef-ink-muted)] shrink-0">
                  <span className="tabular-nums">
                    {String(items.length).padStart(2, "0")}
                  </span>
                  {isCollapsed ? (
                    <ChevronDown size={13} aria-hidden="true" />
                  ) : (
                    <ChevronUp size={13} aria-hidden="true" />
                  )}
                </div>
              </button>

              {!isCollapsed && (
                <div
                  id={bodyId}
                  className={hasMultipleSubGroups ? "space-y-4 pt-1" : ""}
                >
                  {subGroups.map(({ subGroupName, items: subItems }, idx) => (
                    <div key={subGroupName || idx}>
                      {subGroupName && (
                        <div className="flex items-center justify-between gap-2 pb-1 mb-1 border-b border-dashed border-[var(--chef-border)]">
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
                          groupedSections.length === 1
                            ? "grid grid-cols-1 lg:grid-cols-2 gap-x-14 xl:gap-x-20"
                            : "divide-y divide-[var(--chef-border-subtle)]"
                        }
                      >
                        {subItems.map((item) => renderDishRow(item))}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>
          );
        })}
      </div>
    </div>
  );
};

export default CarteMenuView;
