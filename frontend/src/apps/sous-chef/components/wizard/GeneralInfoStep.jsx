import React, { useId, useState } from "react";
import {
  Users,
  Clock,
  Timer,
  Video,
  Image,
  Check,
  Wand2,
  Sparkles,
  ArrowRight,
  ChevronDown,
  Plus,
  Trash2,
  Tag,
} from "lucide-react";
import CustomDropdown from "./CustomDropdown";

const FOCUS_RING =
  "focus-visible:outline-2 focus-visible:outline-[var(--chef-ink)] focus-visible:outline-offset-2";

const DIETARY_META = [
  { key: "isVegetarian", code: "VEG", label: "Vegetarian" },
  { key: "isJain", code: "J", label: "Jain (No Root Veg)" },
  { key: "isSwaminarayan", code: "SW", label: "Swaminarayan" },
  { key: "isVegan", code: "VG", label: "Vegan (No Dairy)" },
  { key: "isGlutenFree", code: "GF", label: "Gluten-Free" },
];

const GeneralInfoStep = ({
  formData,
  setFormData,
  cuisines,
  courses,
  difficulties,
  isValid,
  titleError,
  titleInputRef,
  onClearTitleError,
  onToggleDietary,
  onOpenImport,
  onAdvance,
}) => {
  const titleId = useId();
  const titleErrorId = useId();
  const descId = useId();
  const servesId = useId();
  const prepId = useId();
  const cookId = useId();
  const tagsId = useId();
  const videoId = useId();
  const coverId = useId();

  const hasPopulatedIngredients = (formData.ingredients || []).some((i) =>
    i.name?.trim()
  );
  const hasPopulatedSteps = (formData.instructions || []).some((s) =>
    s.instruction?.trim()
  );
  const hasOptionalExtras = Boolean(
    formData.tags?.trim() ||
      formData.videoUrl?.trim() ||
      formData.coverImage?.trim()
  );

  const [showMethodEditor, setShowMethodEditor] = useState(
    () => hasPopulatedIngredients || hasPopulatedSteps
  );
  const [showOptionalExtras, setShowOptionalExtras] = useState(
    () => hasOptionalExtras
  );

  const updateIngredient = (idx, patch) => {
    setFormData((prev) => ({
      ...prev,
      ingredients: prev.ingredients.map((item, i) =>
        i === idx ? { ...item, ...patch } : item
      ),
    }));
  };

  const addIngredient = () => {
    setFormData((prev) => ({
      ...prev,
      ingredients: [
        ...prev.ingredients,
        { name: "", quantity: 1, unit: "cup", isPantryStaple: false, notes: "" },
      ],
    }));
  };

  const removeIngredient = (idx) => {
    setFormData((prev) => {
      const next = prev.ingredients.filter((_, i) => i !== idx);
      return {
        ...prev,
        ingredients:
          next.length > 0
            ? next
            : [
                {
                  name: "",
                  quantity: 1,
                  unit: "cup",
                  isPantryStaple: false,
                  notes: "",
                },
              ],
      };
    });
  };

  const updateStep = (idx, patch) => {
    setFormData((prev) => ({
      ...prev,
      instructions: prev.instructions.map((step, i) =>
        i === idx ? { ...step, ...patch } : step
      ),
    }));
  };

  const addStep = () => {
    setFormData((prev) => ({
      ...prev,
      instructions: [
        ...prev.instructions,
        {
          stepNumber: prev.instructions.length + 1,
          title: "",
          instruction: "",
          timerDurationSeconds: 0,
          chefTip: "",
        },
      ],
    }));
  };

  const removeStep = (idx) => {
    setFormData((prev) => {
      const next = prev.instructions
        .filter((_, i) => i !== idx)
        .map((step, i) => ({ ...step, stepNumber: i + 1 }));
      return {
        ...prev,
        instructions:
          next.length > 0
            ? next
            : [
                {
                  stepNumber: 1,
                  title: "",
                  instruction: "",
                  timerDurationSeconds: 0,
                  chefTip: "",
                },
              ],
      };
    });
  };

  const handleFormSubmit = (e) => {
    e.preventDefault();
    onAdvance?.();
  };

  return (
    <form onSubmit={handleFormSubmit} noValidate className="space-y-4">
      {/* Editorial AI / Link Import Banner */}
      <div className="rounded-[0.75em] border border-[var(--chef-border-subtle)] bg-[var(--chef-surface-warm)] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-start sm:items-center gap-3 min-w-0">
          <div
            aria-hidden="true"
            className="w-9 h-9 rounded-[0.48em] bg-[var(--chef-surface)] border border-[var(--chef-border-subtle)] text-[var(--chef-accent-text)] flex items-center justify-center shrink-0"
          >
            <Sparkles size={16} />
          </div>
          <div className="min-w-0">
            <span className="text-[13px] font-semibold text-[var(--chef-ink)] block">
              Have a YouTube, Reel, or Recipe Text?
            </span>
            <span className="text-xs text-[var(--chef-ink-muted)] block truncate mt-0.5">
              Auto-fill title, timings, ingredients &amp; steps in one click.
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={onOpenImport}
          className={`h-11 sm:h-9.5 px-3.5 rounded-[0.48em] bg-[var(--chef-ink)] hover:bg-[var(--chef-accent-hover)] text-[var(--chef-bg)] text-xs font-semibold flex items-center justify-center gap-1.5 shrink-0 transition-colors cursor-pointer ${FOCUS_RING}`}
        >
          <Wand2 size={13} aria-hidden="true" />
          <span>Import Recipe</span>
          <ArrowRight size={13} aria-hidden="true" />
        </button>
      </div>

      {/* Main Dish Basics */}
      <div className="rounded-[0.75em] border border-[var(--chef-border-subtle)] bg-[var(--chef-surface)] p-4 sm:p-5 space-y-4">
        {/* Title */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <label
              htmlFor={titleId}
              className="text-xs font-semibold text-[var(--chef-ink)]"
            >
              Recipe Title *
            </label>
            {!isValid && (
              <span className="px-2 py-0.5 rounded-[0.38em] text-[11px] font-semibold bg-[var(--chef-accent-glow)] text-[var(--chef-accent-text)] border border-[var(--chef-border-subtle)]">
                Required
              </span>
            )}
          </div>
          <input
            ref={titleInputRef}
            id={titleId}
            required
            type="text"
            aria-invalid={Boolean(titleError)}
            aria-describedby={titleError ? titleErrorId : undefined}
            placeholder="e.g. Gujarati Sev Tameta Shaak"
            value={formData.title}
            onChange={(e) => {
              onClearTitleError?.();
              setFormData({ ...formData, title: e.target.value });
            }}
            className={`w-full h-11 sm:h-10 px-3 rounded-[0.48em] border bg-[var(--chef-bg)] text-[14px] font-semibold text-[var(--chef-ink)] placeholder:text-[var(--chef-ink-muted)] transition-colors ${FOCUS_RING} ${
              titleError
                ? "border-[#9A3412] focus:border-[#9A3412]"
                : "border-[var(--chef-border)] focus:border-[var(--chef-ink)]"
            }`}
          />
          {titleError && (
            <p
              id={titleErrorId}
              role="alert"
              className="text-xs font-semibold text-[#9A3412]"
            >
              {titleError}
            </p>
          )}
        </div>

        {/* Description */}
        <div className="space-y-1.5">
          <label
            htmlFor={descId}
            className="block text-xs font-semibold text-[var(--chef-ink)]"
          >
            Brief Description
          </label>
          <textarea
            id={descId}
            rows={2}
            placeholder="Short introduction, flavour profile, or serving tip..."
            value={formData.description}
            onChange={(e) =>
              setFormData({ ...formData, description: e.target.value })
            }
            className={`w-full p-3 rounded-[0.48em] border border-[var(--chef-border)] bg-[var(--chef-bg)] text-[13.5px] text-[var(--chef-ink)] placeholder:text-[var(--chef-ink-muted)] focus:border-[var(--chef-ink)] resize-none transition-colors ${FOCUS_RING}`}
          />
        </div>

        {/* Cuisine & Course Dropdowns */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <CustomDropdown
            label="Cuisine"
            value={formData.cuisine}
            options={cuisines}
            onChange={(val) => setFormData({ ...formData, cuisine: val })}
          />
          <CustomDropdown
            label="Course Type"
            value={formData.courseType}
            options={courses}
            onChange={(val) => setFormData({ ...formData, courseType: val })}
          />
        </div>

        {/* Difficulty, Servings & Timings */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <CustomDropdown
            label="Difficulty"
            value={formData.difficulty}
            options={difficulties}
            onChange={(val) => setFormData({ ...formData, difficulty: val })}
          />

          <div className="grid grid-cols-3 gap-2">
            <div className="space-y-1.5">
              <label
                htmlFor={servesId}
                className="text-xs font-semibold text-[var(--chef-ink)] flex items-center gap-1"
              >
                <Users
                  size={12}
                  aria-hidden="true"
                  className="text-[var(--chef-accent-text)]"
                />
                <span>Serves</span>
              </label>
              <input
                id={servesId}
                type="number"
                min="1"
                value={formData.baseServings}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    baseServings: Math.max(1, parseInt(e.target.value, 10) || 1),
                  })
                }
                className={`w-full h-11 sm:h-10 px-2 rounded-[0.48em] border border-[var(--chef-border)] bg-[var(--chef-bg)] text-[13.5px] font-semibold text-center text-[var(--chef-ink)] focus:border-[var(--chef-ink)] tabular-nums ${FOCUS_RING}`}
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor={prepId}
                className="text-xs font-semibold text-[var(--chef-ink)] flex items-center gap-1"
              >
                <Clock
                  size={12}
                  aria-hidden="true"
                  className="text-[var(--chef-accent-text)]"
                />
                <span>Prep (m)</span>
              </label>
              <input
                id={prepId}
                type="number"
                min="0"
                value={formData.prepTimeMinutes}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    prepTimeMinutes: Math.max(
                      0,
                      parseInt(e.target.value, 10) || 0
                    ),
                  })
                }
                className={`w-full h-11 sm:h-10 px-2 rounded-[0.48em] border border-[var(--chef-border)] bg-[var(--chef-bg)] text-[13.5px] font-semibold text-center text-[var(--chef-ink)] focus:border-[var(--chef-ink)] tabular-nums ${FOCUS_RING}`}
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor={cookId}
                className="text-xs font-semibold text-[var(--chef-ink)] flex items-center gap-1"
              >
                <Timer
                  size={12}
                  aria-hidden="true"
                  className="text-[var(--chef-accent-text)]"
                />
                <span>Cook (m)</span>
              </label>
              <input
                id={cookId}
                type="number"
                min="0"
                value={formData.cookTimeMinutes}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    cookTimeMinutes: Math.max(
                      0,
                      parseInt(e.target.value, 10) || 0
                    ),
                  })
                }
                className={`w-full h-11 sm:h-10 px-2 rounded-[0.48em] border border-[var(--chef-border)] bg-[var(--chef-bg)] text-[13.5px] font-semibold text-center text-[var(--chef-ink)] focus:border-[var(--chef-ink)] tabular-nums ${FOCUS_RING}`}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Editable Ingredients & Cooking Steps (Progressive Disclosure) */}
      <div className="rounded-[0.75em] border border-[var(--chef-border-subtle)] bg-[var(--chef-surface)] overflow-hidden">
        <button
          type="button"
          onClick={() => setShowMethodEditor((p) => !p)}
          aria-expanded={showMethodEditor}
          className={`w-full px-4 sm:px-5 min-h-12 py-3 flex items-center justify-between gap-2 text-left hover:bg-[var(--chef-surface-warm)]/60 transition-colors cursor-pointer ${FOCUS_RING}`}
        >
          <div>
            <span className="text-xs font-semibold text-[var(--chef-ink)] block">
              Ingredients &amp; Cooking Steps
            </span>
            <span className="text-[11px] text-[var(--chef-ink-muted)]">
              {
                (formData.ingredients || []).filter((i) => i.name?.trim())
                  .length
              }{" "}
              ingredients ·{" "}
              {
                (formData.instructions || []).filter((s) =>
                  s.instruction?.trim()
                ).length
              }{" "}
              steps
            </span>
          </div>
          <ChevronDown
            size={15}
            aria-hidden="true"
            className={`text-[var(--chef-ink-muted)] transition-transform duration-150 ${
              showMethodEditor ? "rotate-180 text-[var(--chef-accent-text)]" : ""
            }`}
          />
        </button>

        {showMethodEditor && (
          <div className="px-4 sm:px-5 pb-5 pt-2 border-t border-[var(--chef-border-subtle)] space-y-5">
            {/* Ingredients List */}
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-[var(--chef-ink)]">
                  Ingredients
                </span>
                <button
                  type="button"
                  onClick={addIngredient}
                  className={`min-h-9 px-2.5 rounded-[0.42em] border border-[var(--chef-border)] bg-[var(--chef-surface-warm)] hover:bg-[var(--chef-surface-warm-hover)] text-xs font-semibold text-[var(--chef-ink)] inline-flex items-center gap-1 cursor-pointer ${FOCUS_RING}`}
                >
                  <Plus size={12} aria-hidden="true" />
                  <span>Add Ingredient</span>
                </button>
              </div>

              <div className="space-y-2">
                {(formData.ingredients || []).map((ing, idx) => (
                  <div
                    key={idx}
                    className="grid grid-cols-12 gap-1.5 items-center"
                  >
                    <input
                      type="text"
                      aria-label={`Ingredient ${idx + 1} name`}
                      placeholder="Ingredient (e.g. Toor dal)"
                      value={ing.name}
                      onChange={(e) =>
                        updateIngredient(idx, { name: e.target.value })
                      }
                      className={`col-span-6 h-11 sm:h-9 px-2.5 rounded-[0.42em] border border-[var(--chef-border)] bg-[var(--chef-bg)] text-xs text-[var(--chef-ink)] placeholder:text-[var(--chef-ink-muted)] ${FOCUS_RING}`}
                    />
                    <input
                      type="number"
                      min="0"
                      step="any"
                      aria-label={`Ingredient ${idx + 1} quantity`}
                      placeholder="Qty"
                      value={ing.quantity}
                      onChange={(e) =>
                        updateIngredient(idx, {
                          quantity: Math.max(0, Number(e.target.value) || 0),
                        })
                      }
                      className={`col-span-2 h-11 sm:h-9 px-2 rounded-[0.42em] border border-[var(--chef-border)] bg-[var(--chef-bg)] text-xs text-center text-[var(--chef-ink)] tabular-nums ${FOCUS_RING}`}
                    />
                    <input
                      type="text"
                      aria-label={`Ingredient ${idx + 1} unit`}
                      placeholder="Unit"
                      value={ing.unit}
                      onChange={(e) =>
                        updateIngredient(idx, { unit: e.target.value })
                      }
                      className={`col-span-3 h-11 sm:h-9 px-2 rounded-[0.42em] border border-[var(--chef-border)] bg-[var(--chef-bg)] text-xs text-[var(--chef-ink)] placeholder:text-[var(--chef-ink-muted)] ${FOCUS_RING}`}
                    />
                    <button
                      type="button"
                      onClick={() => removeIngredient(idx)}
                      aria-label={`Remove ingredient ${idx + 1}`}
                      className={`col-span-1 h-11 sm:h-9 rounded-[0.42em] flex items-center justify-center text-[var(--chef-ink-muted)] hover:text-[#9A3412] hover:bg-[#FDF2EC] cursor-pointer ${FOCUS_RING}`}
                    >
                      <Trash2 size={14} aria-hidden="true" />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Cooking Steps List */}
            <div className="space-y-2.5 pt-2 border-t border-[var(--chef-border-subtle)]">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-[var(--chef-ink)]">
                  Cooking Steps
                </span>
                <button
                  type="button"
                  onClick={addStep}
                  className={`min-h-9 px-2.5 rounded-[0.42em] border border-[var(--chef-border)] bg-[var(--chef-surface-warm)] hover:bg-[var(--chef-surface-warm-hover)] text-xs font-semibold text-[var(--chef-ink)] inline-flex items-center gap-1 cursor-pointer ${FOCUS_RING}`}
                >
                  <Plus size={12} aria-hidden="true" />
                  <span>Add Step</span>
                </button>
              </div>

              <div className="space-y-2">
                {(formData.instructions || []).map((step, idx) => (
                  <div
                    key={idx}
                    className="flex items-start gap-2"
                  >
                    <span className="mt-2 w-6 h-6 rounded-[0.35em] bg-[var(--chef-accent-glow)] text-[var(--chef-accent-text)] text-xs font-semibold flex items-center justify-center shrink-0 tabular-nums">
                      {idx + 1}
                    </span>
                    <textarea
                      rows={2}
                      aria-label={`Step ${idx + 1} instruction`}
                      placeholder={`Describe step ${idx + 1}...`}
                      value={step.instruction}
                      onChange={(e) =>
                        updateStep(idx, { instruction: e.target.value })
                      }
                      className={`flex-1 p-2.5 rounded-[0.42em] border border-[var(--chef-border)] bg-[var(--chef-bg)] text-xs text-[var(--chef-ink)] placeholder:text-[var(--chef-ink-muted)] resize-none ${FOCUS_RING}`}
                    />
                    <button
                      type="button"
                      onClick={() => removeStep(idx)}
                      aria-label={`Remove step ${idx + 1}`}
                      className={`mt-1 w-9 h-9 rounded-[0.42em] flex items-center justify-center text-[var(--chef-ink-muted)] hover:text-[#9A3412] hover:bg-[#FDF2EC] cursor-pointer shrink-0 ${FOCUS_RING}`}
                    >
                      <Trash2 size={14} aria-hidden="true" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Optional Dietary, Tags & Media Disclosure */}
      <div className="rounded-[0.75em] border border-[var(--chef-border-subtle)] bg-[var(--chef-surface)] overflow-hidden">
        <button
          type="button"
          onClick={() => setShowOptionalExtras((p) => !p)}
          aria-expanded={showOptionalExtras}
          className={`w-full px-4 sm:px-5 min-h-12 py-3 flex items-center justify-between gap-2 text-left hover:bg-[var(--chef-surface-warm)]/60 transition-colors cursor-pointer ${FOCUS_RING}`}
        >
          <div>
            <span className="text-xs font-semibold text-[var(--chef-ink)] block">
              Dietary Tags, Labels &amp; Media (Optional)
            </span>
            <span className="text-[11px] text-[var(--chef-ink-muted)]">
              Jain, Swaminarayan, Vegan, custom tags, video or photo URL
            </span>
          </div>
          <ChevronDown
            size={15}
            aria-hidden="true"
            className={`text-[var(--chef-ink-muted)] transition-transform duration-150 ${
              showOptionalExtras
                ? "rotate-180 text-[var(--chef-accent-text)]"
                : ""
            }`}
          />
        </button>

        {showOptionalExtras && (
          <div className="px-4 sm:px-5 pb-5 pt-3 border-t border-[var(--chef-border-subtle)] space-y-4">
            {/* Dietary Compatibility Tags */}
            <div className="space-y-2">
              <span className="text-xs font-semibold text-[var(--chef-ink)] block">
                Dietary Tags
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {DIETARY_META.map(({ key, code, label }) => {
                  const active = formData.dietaryFlags[key];
                  return (
                    <button
                      key={key}
                      type="button"
                      aria-pressed={active}
                      onClick={() => onToggleDietary(key)}
                      className={`flex items-center justify-between min-h-11 sm:min-h-10 px-3 py-2 rounded-[0.48em] border text-left transition-colors cursor-pointer ${FOCUS_RING} ${
                        active
                          ? "border-[var(--chef-accent-text)]/50 bg-[var(--chef-accent-glow)] text-[var(--chef-ink)] font-semibold"
                          : "border-[var(--chef-border-subtle)] bg-[var(--chef-bg)] text-[var(--chef-ink-muted)] hover:bg-[var(--chef-surface-warm)] hover:text-[var(--chef-ink)] font-medium"
                      }`}
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="px-1.5 py-0.5 rounded-[0.3em] text-[10px] font-semibold border border-current text-[var(--chef-accent-text)] shrink-0">
                          {code}
                        </span>
                        <span className="text-[13px] truncate">{label}</span>
                      </div>
                      <div
                        aria-hidden="true"
                        className={`w-4 h-4 rounded-[0.28em] border flex items-center justify-center shrink-0 ${
                          active
                            ? "bg-[var(--chef-ink)] border-[var(--chef-ink)] text-[var(--chef-bg)]"
                            : "border-[var(--chef-border)]"
                        }`}
                      >
                        {active && <Check size={11} strokeWidth={3} />}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Custom Tags */}
            <div className="space-y-1.5">
              <label
                htmlFor={tagsId}
                className="text-xs font-semibold text-[var(--chef-ink)] flex items-center gap-1.5"
              >
                <Tag
                  size={12}
                  aria-hidden="true"
                  className="text-[var(--chef-accent-text)]"
                />
                <span>Tags (Comma-separated)</span>
              </label>
              <input
                id={tagsId}
                type="text"
                placeholder="e.g. weeknight, comfort, monsoon"
                value={formData.tags}
                onChange={(e) =>
                  setFormData({ ...formData, tags: e.target.value })
                }
                className={`w-full h-11 sm:h-10 px-3 rounded-[0.48em] border border-[var(--chef-border)] bg-[var(--chef-bg)] text-[13px] text-[var(--chef-ink)] placeholder:text-[var(--chef-ink-muted)] focus:border-[var(--chef-ink)] ${FOCUS_RING}`}
              />
            </div>

            {/* Optional Media Links */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <label
                  htmlFor={videoId}
                  className="text-xs font-semibold text-[var(--chef-ink)] flex items-center gap-1.5"
                >
                  <Video
                    size={12}
                    aria-hidden="true"
                    className="text-[var(--chef-accent-text)]"
                  />
                  <span>Video Link</span>
                </label>
                <input
                  id={videoId}
                  type="url"
                  placeholder="https://youtube.com/watch?v=..."
                  value={formData.videoUrl}
                  onChange={(e) =>
                    setFormData({ ...formData, videoUrl: e.target.value })
                  }
                  className={`w-full h-11 sm:h-10 px-3 rounded-[0.48em] border border-[var(--chef-border)] bg-[var(--chef-bg)] text-[13px] text-[var(--chef-ink)] placeholder:text-[var(--chef-ink-muted)] focus:border-[var(--chef-ink)] ${FOCUS_RING}`}
                />
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor={coverId}
                  className="text-xs font-semibold text-[var(--chef-ink)] flex items-center gap-1.5"
                >
                  <Image
                    size={12}
                    aria-hidden="true"
                    className="text-[var(--chef-accent-text)]"
                  />
                  <span>Cover Photo URL</span>
                </label>
                <input
                  id={coverId}
                  type="url"
                  placeholder="https://images.unsplash.com/..."
                  value={formData.coverImage}
                  onChange={(e) =>
                    setFormData({ ...formData, coverImage: e.target.value })
                  }
                  className={`w-full h-11 sm:h-10 px-3 rounded-[0.48em] border border-[var(--chef-border)] bg-[var(--chef-bg)] text-[13px] text-[var(--chef-ink)] placeholder:text-[var(--chef-ink-muted)] focus:border-[var(--chef-ink)] ${FOCUS_RING}`}
                />
              </div>
            </div>
          </div>
        )}
      </div>
    </form>
  );
};

export default GeneralInfoStep;
