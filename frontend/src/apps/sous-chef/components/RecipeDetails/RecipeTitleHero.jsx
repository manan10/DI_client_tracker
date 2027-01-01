import React, { useState } from "react";
import { ChefHat, Camera, Pencil } from "lucide-react";

const FOCUS_RING =
  "focus-visible:outline-2 focus-visible:outline-[var(--chef-ink)] focus-visible:outline-offset-2";

const RecipeTitleHero = ({ recipe, onEditSection }) => {
  const [failedSrc, setFailedSrc] = useState(null);

  const prepTime = recipe.prepTimeMinutes || 0;
  const cookTime = recipe.cookTimeMinutes || 0;
  const totalTime = prepTime + cookTime;
  const servings = recipe.baseServings || 4;
  const difficulty = recipe.difficulty || "Medium";
  const cuisine = recipe.cuisine || "Indian";
  const courseType = recipe.courseType || "Main Course";
  const dietaryFlags = recipe.dietaryFlags || {};

  const showPhoto = Boolean(recipe.coverImage) && failedSrc !== recipe.coverImage;

  return (
    <section className="space-y-4">
      {/* Top Identity Row: Thumbnail + Title & Badges */}
      <div className="flex items-start gap-3.5 sm:gap-5">
        {/* Cover Photo Frame */}
        <div className="relative shrink-0">
          <div className="w-24 h-24 sm:w-28 sm:h-28 md:w-32 md:h-32 rounded-[0.75em] overflow-hidden border border-[var(--chef-border)] bg-[var(--chef-ink)] shadow-[0_8px_24px_rgba(18,14,12,0.08)] relative">
            {showPhoto ? (
              <img
                src={recipe.coverImage}
                alt={recipe.title}
                className="w-full h-full object-cover"
                onError={() => setFailedSrc(recipe.coverImage)}
              />
            ) : (
              <div className="w-full h-full flex flex-col items-center justify-center text-amber-300 gap-1 p-2">
                <ChefHat size={22} aria-hidden="true" />
                <span className="text-[11px] font-medium text-[var(--chef-bg)]/85 text-center leading-tight">
                  No Photo
                </span>
              </div>
            )}

            <button
              type="button"
              onClick={() => onEditSection("photo")}
              title="Update Cover Photo"
              aria-label="Update Cover Photo"
              className={`absolute bottom-1 right-1 w-11 h-11 sm:w-8 sm:h-8 rounded-[0.42em] bg-[var(--chef-ink)]/90 hover:bg-[var(--chef-accent-text)] text-[var(--chef-bg)] border border-white/20 flex items-center justify-center transition-colors cursor-pointer ${FOCUS_RING}`}
            >
              <Camera size={13} aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Title, Badges & Edit Trigger */}
        <div className="flex-1 min-w-0 space-y-2">
          <div className="flex items-start justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="px-2.5 py-0.5 rounded-[0.42em] text-[11px] font-semibold bg-[var(--chef-accent-glow)] text-[var(--chef-accent-text)] border border-[var(--chef-border-subtle)]">
                {cuisine}
              </span>

              <span className="px-2.5 py-0.5 rounded-[0.42em] text-[11px] font-semibold bg-[var(--chef-surface-warm)] text-[var(--chef-ink)] border border-[var(--chef-border-subtle)]">
                {courseType}
              </span>

              {dietaryFlags?.isJain && (
                <span className="px-2 py-0.5 rounded-[0.42em] text-[11px] font-semibold bg-emerald-500/15 text-emerald-800 border border-emerald-700/25">
                  Jain
                </span>
              )}
              {dietaryFlags?.isSwaminarayan && (
                <span className="px-2 py-0.5 rounded-[0.42em] text-[11px] font-semibold bg-[var(--chef-accent-glow)] text-[var(--chef-accent-text)] border border-[var(--chef-border-subtle)]">
                  Swaminarayan
                </span>
              )}
              {dietaryFlags?.isVegetarian && (
                <span className="px-2 py-0.5 rounded-[0.42em] text-[11px] font-semibold bg-emerald-500/15 text-emerald-800 border border-emerald-700/25">
                  Veg
                </span>
              )}
              {dietaryFlags?.isVegan && (
                <span className="px-2 py-0.5 rounded-[0.42em] text-[11px] font-semibold bg-lime-500/15 text-lime-800 border border-lime-700/25">
                  Vegan
                </span>
              )}
              {dietaryFlags?.isGlutenFree && (
                <span className="px-2 py-0.5 rounded-[0.42em] text-[11px] font-semibold bg-sky-500/15 text-sky-800 border border-sky-700/25">
                  GF
                </span>
              )}
            </div>

            <button
              type="button"
              onClick={() => onEditSection("details")}
              title="Edit Recipe Details"
              aria-label="Edit Recipe Details"
              className={`inline-flex items-center justify-center gap-1.5 min-w-11 h-11 sm:min-w-0 sm:h-8 px-2.5 rounded-[0.42em] border border-[var(--chef-border)] bg-[var(--chef-surface)] hover:bg-[var(--chef-surface-warm)] text-xs font-semibold text-[var(--chef-ink)] transition-colors cursor-pointer shrink-0 ${FOCUS_RING}`}
            >
              <Pencil size={12} aria-hidden="true" />
              <span className="hidden sm:inline">Edit</span>
            </button>
          </div>

          <h1
            style={{
              fontFamily: '"Bricolage Grotesque", system-ui, sans-serif',
              fontWeight: 575,
              letterSpacing: "-0.03em",
              lineHeight: 1.04,
            }}
            className="text-2xl sm:text-4xl lg:text-[42px] text-[var(--chef-ink)]"
          >
            {recipe.title}
          </h1>

          {recipe.description && (
            <p className="hidden sm:block text-[14.5px] text-[var(--chef-ink-muted)] leading-relaxed max-w-4xl">
              {recipe.description}
            </p>
          )}
        </div>
      </div>

      {/* Mobile Full-Width Description */}
      {recipe.description && (
        <p className="sm:hidden text-[13px] text-[var(--chef-ink-muted)] leading-relaxed">
          {recipe.description}
        </p>
      )}

      {/* Telemetry Strip */}
      <div className="rounded-[0.75em] border border-[var(--chef-border-subtle)] bg-[var(--chef-surface)] px-3.5 py-2.5 sm:px-4 sm:py-3">
        {/* Mobile Layout */}
        <div className="sm:hidden space-y-2">
          <div className="grid grid-cols-4 divide-x divide-[var(--chef-border-subtle)] text-center">
            <div className="pr-1.5">
              <span className="block text-[11px] font-medium text-[var(--chef-ink-muted)]">
                Prep
              </span>
              <span className="font-semibold text-[13px] text-[var(--chef-ink)] tabular-nums">
                {prepTime}m
              </span>
            </div>

            <div className="px-1.5">
              <span className="block text-[11px] font-medium text-[var(--chef-ink-muted)]">
                Cook
              </span>
              <span className="font-semibold text-[13px] text-[var(--chef-ink)] tabular-nums">
                {cookTime}m
              </span>
            </div>

            <div className="px-1.5">
              <span className="block text-[11px] font-semibold text-[var(--chef-accent-text)]">
                Total
              </span>
              <span className="font-semibold text-[13px] text-[var(--chef-accent-text)] tabular-nums">
                {totalTime}m
              </span>
            </div>

            <div className="pl-1.5">
              <span className="block text-[11px] font-medium text-[var(--chef-ink-muted)]">
                Yield
              </span>
              <span className="font-semibold text-[13px] text-[var(--chef-ink)] tabular-nums">
                {servings}p
              </span>
            </div>
          </div>

          <div className="pt-1 border-t border-[var(--chef-border-subtle)] flex items-center justify-between text-xs">
            <div className="flex items-center gap-1.5">
              <span className="text-[var(--chef-ink-muted)]">Level:</span>
              <span className="font-semibold text-[var(--chef-ink)] capitalize">
                {difficulty}
              </span>
            </div>

            <button
              type="button"
              onClick={() => onEditSection("stats")}
              className={`inline-flex items-center gap-1.5 min-h-11 px-2 text-xs font-semibold text-[var(--chef-accent-text)] hover:underline cursor-pointer rounded-[0.35em] ${FOCUS_RING}`}
            >
              <Pencil size={11} aria-hidden="true" />
              <span>Edit Timings</span>
            </button>
          </div>
        </div>

        {/* Desktop Layout */}
        <div className="hidden sm:flex items-center justify-between gap-4 text-[13px]">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5">
            <div className="inline-flex items-center gap-1.5">
              <span className="text-[var(--chef-ink-muted)]">Prep:</span>
              <span className="font-semibold text-[var(--chef-ink)] tabular-nums">
                {prepTime} mins
              </span>
            </div>

            <span aria-hidden="true" className="text-[var(--chef-border)]">
              ·
            </span>

            <div className="inline-flex items-center gap-1.5">
              <span className="text-[var(--chef-ink-muted)]">Cook:</span>
              <span className="font-semibold text-[var(--chef-ink)] tabular-nums">
                {cookTime} mins
              </span>
            </div>

            <span aria-hidden="true" className="text-[var(--chef-border)]">
              ·
            </span>

            <div className="inline-flex items-center gap-1.5 text-[var(--chef-accent-text)] font-semibold">
              <span>Total:</span>
              <span className="tabular-nums">{totalTime} mins</span>
            </div>

            <span aria-hidden="true" className="text-[var(--chef-border)]">
              ·
            </span>

            <div className="inline-flex items-center gap-1.5">
              <span className="text-[var(--chef-ink-muted)]">Servings:</span>
              <span className="font-semibold text-[var(--chef-ink)] tabular-nums">
                {servings}
              </span>
            </div>

            <span aria-hidden="true" className="text-[var(--chef-border)]">
              ·
            </span>

            <div className="inline-flex items-center gap-1.5">
              <span className="text-[var(--chef-ink-muted)]">Level:</span>
              <span className="font-semibold text-[var(--chef-ink)] capitalize">
                {difficulty}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onEditSection("stats")}
            className={`shrink-0 inline-flex items-center gap-1.5 h-8 px-2.5 rounded-[0.42em] border border-[var(--chef-border)] bg-[var(--chef-surface-warm)] hover:bg-[var(--chef-surface-warm-hover)] text-xs font-semibold text-[var(--chef-ink)] transition-colors cursor-pointer ${FOCUS_RING}`}
          >
            <Pencil size={11} aria-hidden="true" />
            <span>Edit Timings</span>
          </button>
        </div>
      </div>
    </section>
  );
};

export default RecipeTitleHero;
