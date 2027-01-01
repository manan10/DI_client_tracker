import React from "react";
import {
  Clock,
  Timer,
  Users,
  Check,
  Video,
  Leaf,
  Layers,
} from "lucide-react";

const DIETARY_PILLS = {
  isVegetarian: { code: "VEG", label: "Vegetarian" },
  isJain: { code: "J", label: "Jain" },
  isSwaminarayan: { code: "SW", label: "Swaminarayan" },
  isVegan: { code: "VG", label: "Vegan" },
  isGlutenFree: { code: "GF", label: "Gluten-Free" },
};

const ReviewStep = ({ formData }) => {
  const activeDietary = Object.entries(formData.dietaryFlags || {})
    .filter(([, val]) => Boolean(val))
    .map(([key]) => DIETARY_PILLS[key])
    .filter(Boolean);

  const validIngredients = (formData.ingredients || []).filter(
    (item) => item.name && item.name.trim().length > 0
  );
  const validInstructions = (formData.instructions || []).filter(
    (item) => item.instruction && item.instruction.trim().length > 0
  );

  return (
    <div className="space-y-4">
      {/* Dish Summary Card */}
      <div className="rounded-[0.75em] border border-[var(--chef-border-subtle)] bg-[var(--chef-surface)] p-4 sm:p-5 space-y-3.5">
        <div className="flex items-start justify-between gap-3 border-b border-[var(--chef-border-subtle)] pb-3">
          <div className="min-w-0">
            <span className="text-xs font-semibold text-[var(--chef-accent-text)] block mb-0.5">
              {formData.cuisine} · {formData.courseType} · {formData.difficulty}
            </span>
            <h4
              style={{
                fontFamily: '"Bricolage Grotesque", system-ui, sans-serif',
                fontWeight: 575,
                letterSpacing: "-0.02em",
              }}
              className="text-xl text-[var(--chef-ink)] leading-tight truncate"
            >
              {formData.title || "Untitled Recipe"}
            </h4>
          </div>

          <span className="shrink-0 px-2.5 py-0.5 rounded-[0.42em] text-[11px] font-semibold bg-emerald-500/15 text-emerald-800 border border-emerald-700/25 inline-flex items-center gap-1">
            <Check size={12} strokeWidth={2.5} aria-hidden="true" />
            Ready
          </span>
        </div>

        {formData.description && (
          <p className="text-[13px] text-[var(--chef-ink-muted)] leading-relaxed">
            {formData.description}
          </p>
        )}

        {/* Metrics Strip */}
        <div className="grid grid-cols-3 rounded-[0.48em] overflow-hidden border border-[var(--chef-border-subtle)] bg-[var(--chef-surface-warm)]/60 divide-x divide-[var(--chef-border-subtle)]">
          <div className="p-2.5 text-center">
            <span className="text-[11px] font-semibold text-[var(--chef-ink-muted)] flex items-center justify-center gap-1">
              <Users
                size={12}
                aria-hidden="true"
                className="text-[var(--chef-accent-text)]"
              />
              Servings
            </span>
            <p className="text-sm font-bold text-[var(--chef-ink)] tabular-nums mt-0.5">
              {formData.baseServings}
            </p>
          </div>

          <div className="p-2.5 text-center">
            <span className="text-[11px] font-semibold text-[var(--chef-ink-muted)] flex items-center justify-center gap-1">
              <Clock
                size={12}
                aria-hidden="true"
                className="text-[var(--chef-accent-text)]"
              />
              Prep
            </span>
            <p className="text-sm font-bold text-[var(--chef-ink)] tabular-nums mt-0.5">
              {formData.prepTimeMinutes}m
            </p>
          </div>

          <div className="p-2.5 text-center">
            <span className="text-[11px] font-semibold text-[var(--chef-ink-muted)] flex items-center justify-center gap-1">
              <Timer
                size={12}
                aria-hidden="true"
                className="text-[var(--chef-accent-text)]"
              />
              Cook
            </span>
            <p className="text-sm font-bold text-[var(--chef-ink)] tabular-nums mt-0.5">
              {formData.cookTimeMinutes}m
            </p>
          </div>
        </div>

        {/* Dietary Pills */}
        {activeDietary.length > 0 && (
          <div className="flex flex-wrap items-center gap-1.5">
            {activeDietary.map((diet) => (
              <span
                key={diet.code}
                className="px-2 py-0.5 rounded-[0.42em] text-[11px] font-semibold bg-[var(--chef-accent-glow)] text-[var(--chef-ink)] border border-[var(--chef-border-subtle)] inline-flex items-center gap-1.5"
              >
                <span className="text-[var(--chef-accent-text)]">
                  {diet.code}
                </span>
                <span>{diet.label}</span>
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Ingredients Snapshot */}
      <div className="rounded-[0.75em] border border-[var(--chef-border-subtle)] bg-[var(--chef-surface)] p-4 sm:p-5 space-y-2.5">
        <div className="flex items-center justify-between border-b border-[var(--chef-border-subtle)] pb-2">
          <span className="text-xs font-semibold text-[var(--chef-ink)] flex items-center gap-1.5">
            <Leaf
              size={13}
              aria-hidden="true"
              className="text-emerald-700"
            />
            <span>Ingredients ({validIngredients.length})</span>
          </span>
          <span className="text-[11px] font-medium text-[var(--chef-ink-muted)]">
            {validIngredients.filter((i) => i.isPantryStaple).length} staples
          </span>
        </div>

        <div className="flex flex-wrap gap-1.5 max-h-36 overflow-y-auto no-scrollbar">
          {validIngredients.length > 0 ? (
            validIngredients.map((item, idx) => (
              <span
                key={idx}
                className="px-2.5 py-1 rounded-[0.42em] text-xs bg-[var(--chef-surface-warm)] text-[var(--chef-ink)] border border-[var(--chef-border-subtle)] flex items-center gap-1.5"
              >
                <span className="font-medium">{item.name}</span>
                {item.quantity ? (
                  <span className="text-[11px] font-semibold text-[var(--chef-accent-text)] tabular-nums">
                    {`${item.quantity} ${item.unit || ""}`.trim()}
                  </span>
                ) : null}
              </span>
            ))
          ) : (
            <span className="text-xs text-[var(--chef-ink-muted)] italic">
              No ingredients added yet
            </span>
          )}
        </div>
      </div>

      {/* Steps Snapshot */}
      <div className="rounded-[0.75em] border border-[var(--chef-border-subtle)] bg-[var(--chef-surface)] p-4 sm:p-5 space-y-2.5">
        <div className="flex items-center justify-between border-b border-[var(--chef-border-subtle)] pb-2">
          <span className="text-xs font-semibold text-[var(--chef-ink)] flex items-center gap-1.5">
            <Layers
              size={13}
              aria-hidden="true"
              className="text-[var(--chef-accent-text)]"
            />
            <span>Cooking Steps ({validInstructions.length})</span>
          </span>
          <span className="text-[11px] font-medium text-[var(--chef-ink-muted)]">
            Numbered in order
          </span>
        </div>

        <div className="divide-y divide-[var(--chef-border-subtle)] max-h-44 overflow-y-auto no-scrollbar">
          {validInstructions.length > 0 ? (
            validInstructions.map((step, idx) => (
              <div
                key={idx}
                className="py-2.5 first:pt-0 last:pb-0 flex items-start gap-2.5 text-xs"
              >
                <span className="px-1.5 py-0.5 rounded-[0.35em] bg-[var(--chef-accent-glow)] text-[var(--chef-accent-text)] border border-[var(--chef-border-subtle)] font-semibold text-[11px] shrink-0 tabular-nums">
                  {idx + 1}
                </span>
                <div className="flex-1 min-w-0">
                  {step.title && (
                    <span className="font-semibold text-[var(--chef-ink)] block truncate">
                      {step.title}
                    </span>
                  )}
                  <p className="text-xs text-[var(--chef-ink-muted)] line-clamp-2 leading-relaxed">
                    {step.instruction}
                  </p>
                </div>
                {step.timerDurationSeconds > 0 && (
                  <span className="text-[11px] font-medium text-[var(--chef-ink-muted)] shrink-0 tabular-nums">
                    {Math.round(step.timerDurationSeconds / 60)}m
                  </span>
                )}
              </div>
            ))
          ) : (
            <span className="text-xs text-[var(--chef-ink-muted)] italic">
              No steps added yet
            </span>
          )}
        </div>
      </div>

      {/* Video Attached Badge */}
      {formData.videoUrl && (
        <div className="rounded-[0.75em] border border-[var(--chef-border-subtle)] bg-[var(--chef-surface)] p-3 flex items-center justify-between text-xs">
          <span className="text-[var(--chef-ink-muted)] flex items-center gap-1.5 truncate">
            <Video
              size={13}
              aria-hidden="true"
              className="text-[var(--chef-accent-text)] shrink-0"
            />
            <span className="truncate">{formData.videoUrl}</span>
          </span>
          <span className="text-[11px] text-emerald-700 font-semibold shrink-0 ml-2">
            Linked
          </span>
        </div>
      )}
    </div>
  );
};

export default ReviewStep;
