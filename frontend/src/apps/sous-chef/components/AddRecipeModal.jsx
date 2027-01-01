import React, { useState, useEffect, useCallback, useId, useRef } from "react";
import {
  X,
  ArrowRight,
  ArrowLeft,
  Check,
  Loader2,
  FileText,
  CheckCircle2,
} from "lucide-react";
import { useApi } from "../../../shared/hooks/useApi";
import { toast } from "sonner";

import WizardProgressBar from "./wizard/WizardProgressBar";
import SmartPasteStep from "./wizard/SmartPasteStep";
import GeneralInfoStep from "./wizard/GeneralInfoStep";
import ReviewStep from "./wizard/ReviewStep";
import "../styles/theme.css";
import "../styles/font.css";

const FOCUS_RING =
  "focus-visible:outline-2 focus-visible:outline-[var(--chef-ink)] focus-visible:outline-offset-2";

const FOCUSABLE_SELECTOR =
  'a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])';

const CUISINES = [
  "North Indian",
  "Gujarati",
  "South Indian",
  "Street Food",
  "Italian",
  "Asian",
  "Continental",
  "Dessert",
  "Other",
];

const COURSES = [
  "Main Course",
  "Appetizer",
  "Breakfast",
  "Snack",
  "Dessert",
  "Drink",
  "Side Dish",
];

const DIFFICULTIES = [
  { label: "Easy", desc: "Simple and quick" },
  { label: "Medium", desc: "Everyday cooking" },
  { label: "Expert", desc: "More prep and steps" },
];

const WIZARD_STEPS = [
  {
    id: 1,
    key: "details",
    title: "Details",
    subtitle: "Name, cuisine & time",
    icon: FileText,
  },
  {
    id: 2,
    key: "review",
    title: "Review",
    subtitle: "Confirm & publish",
    icon: CheckCircle2,
  },
];

const INITIAL_FORM = {
  title: "",
  description: "",
  cuisine: "North Indian",
  courseType: "Main Course",
  difficulty: "Medium",
  baseServings: 4,
  prepTimeMinutes: 10,
  cookTimeMinutes: 15,
  videoUrl: "",
  coverImage: "",
  tags: "",
  dietaryFlags: {
    isVegetarian: true,
    isJain: false,
    isSwaminarayan: false,
    isVegan: false,
    isGlutenFree: false,
  },
  ingredients: [
    { name: "", quantity: 1, unit: "cup", isPantryStaple: false, notes: "" },
  ],
  instructions: [
    {
      stepNumber: 1,
      title: "",
      instruction: "",
      timerDurationSeconds: 0,
      chefTip: "",
    },
  ],
};

const isFormDirty = (form, rawText, importVideoUrl) => {
  if (rawText.trim() || importVideoUrl.trim()) return true;
  if (
    form.title.trim() ||
    form.description.trim() ||
    form.videoUrl.trim() ||
    form.coverImage.trim() ||
    form.tags.trim()
  ) {
    return true;
  }
  if (
    form.cuisine !== INITIAL_FORM.cuisine ||
    form.courseType !== INITIAL_FORM.courseType ||
    form.difficulty !== INITIAL_FORM.difficulty ||
    form.baseServings !== INITIAL_FORM.baseServings ||
    form.prepTimeMinutes !== INITIAL_FORM.prepTimeMinutes ||
    form.cookTimeMinutes !== INITIAL_FORM.cookTimeMinutes
  ) {
    return true;
  }
  if (
    Object.keys(INITIAL_FORM.dietaryFlags).some(
      (k) => form.dietaryFlags[k] !== INITIAL_FORM.dietaryFlags[k]
    )
  ) {
    return true;
  }
  if (form.ingredients.some((i) => i.name?.trim())) return true;
  if (form.instructions.some((s) => s.instruction?.trim())) return true;
  return false;
};

const AddRecipeModal = ({ isOpen, onClose, onRecipeCreated }) => {
  const { request } = useApi();
  const [currentStep, setCurrentStep] = useState(1);
  const [isImportOpen, setIsImportOpen] = useState(false);
  const [importMode, setImportMode] = useState("url");
  const [importVideoUrl, setImportVideoUrl] = useState("");
  const [formData, setFormData] = useState(INITIAL_FORM);
  const [loading, setLoading] = useState(false);
  const [isAiParsing, setIsAiParsing] = useState(false);
  const [rawText, setRawText] = useState("");
  const [confirmDiscard, setConfirmDiscard] = useState(false);
  const [titleError, setTitleError] = useState("");

  const headingId = useId();
  const dialogRef = useRef(null);
  const previousFocusRef = useRef(null);
  const titleInputRef = useRef(null);
  const keepEditingRef = useRef(null);

  const resetDraft = useCallback(() => {
    setFormData(INITIAL_FORM);
    setRawText("");
    setImportVideoUrl("");
    setImportMode("url");
    setConfirmDiscard(false);
    setTitleError("");
    setCurrentStep(1);
    setIsImportOpen(false);
  }, []);

  // Lock body scroll, capture opener focus, move focus into dialog, and restore on close
  useEffect(() => {
    if (isOpen) {
      previousFocusRef.current = document.activeElement;
      document.body.style.overflow = "hidden";
      const frame = requestAnimationFrame(() => {
        (titleInputRef.current || dialogRef.current)?.focus();
      });
      return () => {
        cancelAnimationFrame(frame);
        document.body.style.overflow = "unset";
      };
    } else {
      document.body.style.overflow = "unset";
      if (previousFocusRef.current instanceof HTMLElement) {
        previousFocusRef.current.focus();
        previousFocusRef.current = null;
      }
    }
  }, [isOpen]);

  const hasUnsavedDraft = isFormDirty(formData, rawText, importVideoUrl);

  const handleRequestClose = useCallback(() => {
    if (loading || isAiParsing) return;
    if (hasUnsavedDraft && !confirmDiscard) {
      setConfirmDiscard(true);
      requestAnimationFrame(() => keepEditingRef.current?.focus());
      return;
    }
    resetDraft();
    onClose();
  }, [loading, isAiParsing, hasUnsavedDraft, confirmDiscard, resetDraft, onClose]);

  const handleDiscardConfirm = () => {
    resetDraft();
    onClose();
  };

  // Escape key & Tab focus trap inside dialog
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e) => {
      if (e.key === "Escape") {
        e.preventDefault();
        handleRequestClose();
        return;
      }
      if (e.key === "Tab" && dialogRef.current) {
        const focusables = Array.from(
          dialogRef.current.querySelectorAll(FOCUSABLE_SELECTOR)
        ).filter((el) => el.offsetParent !== null);
        if (!focusables.length) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, handleRequestClose]);

  if (!isOpen) return null;

  const isDetailsValid = Boolean(formData.title.trim());

  const applyExtractedRecipe = (parsed, overrideVideoUrl = null) => {
    setTitleError("");
    setFormData((prev) => ({
      ...prev,
      title: parsed.title || prev.title,
      description: parsed.description || prev.description,
      cuisine: parsed.cuisine || prev.cuisine,
      courseType: parsed.courseType || prev.courseType,
      difficulty: parsed.difficulty || prev.difficulty,
      baseServings: parsed.baseServings ?? prev.baseServings,
      prepTimeMinutes: parsed.prepTimeMinutes ?? prev.prepTimeMinutes,
      cookTimeMinutes: parsed.cookTimeMinutes ?? prev.cookTimeMinutes,
      tags: Array.isArray(parsed.tags) ? parsed.tags.join(", ") : prev.tags,
      dietaryFlags: {
        ...prev.dietaryFlags,
        ...(parsed.dietaryFlags || {}),
      },
      videoUrl: overrideVideoUrl || prev.videoUrl,
      ingredients:
        Array.isArray(parsed.ingredients) && parsed.ingredients.length > 0
          ? parsed.ingredients
          : prev.ingredients,
      instructions:
        Array.isArray(parsed.instructions) && parsed.instructions.length > 0
          ? parsed.instructions
          : prev.instructions,
    }));
  };

  const handleAiParse = async () => {
    if (!rawText.trim()) {
      toast.error("Please paste recipe text first");
      return;
    }

    setIsAiParsing(true);
    try {
      const response = await request("/recipes/parse", "POST", { rawText });

      if (response && (response.success || response.data)) {
        const parsed = response.data || response;
        applyExtractedRecipe(parsed);
        toast.success("Recipe imported! Check the details below.");
        setIsImportOpen(false);
        setCurrentStep(1);
      } else {
        toast.error(response?.message || "Could not read recipe text");
      }
    } catch (err) {
      toast.error(err?.message || "Failed to reach recipe service");
    } finally {
      setIsAiParsing(false);
    }
  };

  const handleUrlParse = async (targetUrl) => {
    if (!targetUrl || !targetUrl.trim()) {
      toast.error("Please provide a valid YouTube or Instagram link");
      return;
    }

    const cleanUrl = targetUrl.trim();
    setIsAiParsing(true);
    try {
      const response = await request("/recipes/parse-url", "POST", {
        url: cleanUrl,
      });

      if (response && (response.success || response.data)) {
        const parsed = response.data || response;
        applyExtractedRecipe(parsed, response.videoUrl || cleanUrl);
        toast.success("Recipe imported from video! Check the details below.");
        setIsImportOpen(false);
        setCurrentStep(1);
      } else {
        toast.error(response?.message || "Could not extract details from link");
      }
    } catch (err) {
      toast.error(
        err?.message ||
          "Could not read video link. You can paste the description manually."
      );
    } finally {
      setIsAiParsing(false);
    }
  };

  const focusTitleWithError = () => {
    setTitleError("Please enter a recipe title.");
    setIsImportOpen(false);
    setCurrentStep(1);
    requestAnimationFrame(() => titleInputRef.current?.focus());
  };

  const handleNextStep = () => {
    if (!isDetailsValid) {
      focusTitleWithError();
      return;
    }
    setCurrentStep(2);
  };

  const handlePrevStep = () => {
    if (isImportOpen) {
      setIsImportOpen(false);
      return;
    }
    if (currentStep > 1) {
      setCurrentStep(1);
    }
  };

  const handleJumpToStep = (stepNumber) => {
    setIsImportOpen(false);
    if (stepNumber === currentStep) return;
    if (stepNumber === 2 && !isDetailsValid) {
      focusTitleWithError();
      return;
    }
    setCurrentStep(stepNumber);
  };

  const handleToggleDietary = (flag) => {
    setFormData((prev) => ({
      ...prev,
      dietaryFlags: {
        ...prev.dietaryFlags,
        [flag]: !prev.dietaryFlags[flag],
      },
    }));
  };

  const handleSubmit = async (e) => {
    if (e) e.preventDefault();

    if (!isDetailsValid) {
      focusTitleWithError();
      return;
    }

    const validIngredients = (formData.ingredients || [])
      .filter((ing) => ing.name && ing.name.trim().length > 0)
      .map((ing) => ({
        name: ing.name.trim(),
        quantity: Number(ing.quantity) || 1,
        unit: ing.unit ? ing.unit.trim() : "",
        isPantryStaple: Boolean(ing.isPantryStaple),
        notes: ing.notes ? ing.notes.trim() : "",
      }));

    const validInstructions = (formData.instructions || [])
      .filter((step) => step.instruction && step.instruction.trim().length > 0)
      .map((step, idx) => ({
        stepNumber: idx + 1,
        title: step.title ? step.title.trim() : "",
        instruction: step.instruction.trim(),
        timerDurationSeconds: Number(step.timerDurationSeconds) || 0,
        chefTip: step.chefTip ? step.chefTip.trim() : "",
      }));

    const payload = {
      title: formData.title.trim(),
      description: formData.description.trim(),
      cuisine: formData.cuisine,
      courseType: formData.courseType,
      difficulty: formData.difficulty,
      baseServings: Number(formData.baseServings) || 4,
      prepTimeMinutes: Number(formData.prepTimeMinutes) || 0,
      cookTimeMinutes: Number(formData.cookTimeMinutes) || 0,
      dietaryFlags: formData.dietaryFlags,
      ingredients: validIngredients,
      instructions: validInstructions,
      videoUrl: formData.videoUrl.trim(),
      coverImage: formData.coverImage.trim(),
      tags: formData.tags
        ? formData.tags
            .split(",")
            .map((t) => t.trim())
            .filter(Boolean)
        : [],
    };

    setLoading(true);
    try {
      const response = await request("/recipes", "POST", payload);

      if (response && (response.success || response.data)) {
        toast.success("Recipe published successfully!");
        resetDraft();
        if (onRecipeCreated) {
          onRecipeCreated(response.data || response);
        }
        onClose();
      } else {
        toast.error(response?.message || "Failed to save recipe");
      }
    } catch (err) {
      toast.error(err?.message || "Error saving recipe");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      style={{ fontFamily: '"Familjen Grotesk", system-ui, sans-serif' }}
      className="fixed inset-0 z-50 flex items-end sm:items-stretch sm:justify-end bg-stone-950/60 backdrop-blur-xs transition-opacity duration-300"
    >
      {/* Backdrop */}
      <div
        aria-hidden="true"
        className="absolute inset-0"
        onClick={handleRequestClose}
      />

      {/* Drawer */}
      <div
        ref={dialogRef}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-labelledby={headingId}
        className="relative z-10 w-full sm:w-[580px] max-h-[92vh] sm:max-h-full h-[90vh] sm:h-full flex flex-col bg-[var(--chef-bg)] rounded-t-[1em] sm:rounded-tr-none sm:rounded-l-[0.75em] border-t sm:border-t-0 sm:border-l border-[var(--chef-border)] text-[var(--chef-ink)] shadow-[0_24px_64px_rgba(18,14,12,0.32)] overflow-hidden outline-none"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Editorial Masthead Header */}
        <header className="px-5 sm:px-6 pt-4 pb-3.5 border-b border-[var(--chef-border-subtle)] bg-[var(--chef-surface)] flex items-start justify-between gap-4 shrink-0">
          <div className="min-w-0 space-y-1">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="px-2 py-0.5 rounded-[0.42em] text-[11px] font-semibold bg-[var(--chef-accent-glow)] text-[var(--chef-accent-text)] border border-[var(--chef-border-subtle)]">
                शाही रसोई · Kitchen Entry
              </span>
              <span className="px-2 py-0.5 rounded-[0.42em] text-[11px] font-semibold bg-[var(--chef-surface-warm)] text-[var(--chef-ink-muted)] border border-[var(--chef-border-subtle)]">
                {isImportOpen ? "AI Importer" : `Step ${currentStep} of 2`}
              </span>
            </div>

            <h2
              id={headingId}
              style={{
                fontFamily: '"Bricolage Grotesque", system-ui, sans-serif',
                fontWeight: 575,
                letterSpacing: "-0.025em",
              }}
              className="text-2xl sm:text-[28px] text-[var(--chef-ink)] leading-tight truncate pt-0.5"
            >
              {formData.title.trim() ? (
                formData.title
              ) : (
                <>
                  Add{" "}
                  <span className="text-[var(--chef-accent-text)]">Recipe</span>
                </>
              )}
            </h2>
          </div>

          <button
            type="button"
            onClick={handleRequestClose}
            className={`h-11 sm:h-9 px-3 rounded-[0.48em] border border-[var(--chef-border)] bg-[var(--chef-surface)] hover:bg-[var(--chef-surface-warm)] text-[var(--chef-ink-muted)] hover:text-[var(--chef-ink)] flex items-center gap-1 text-xs font-semibold transition-colors cursor-pointer shrink-0 ${FOCUS_RING}`}
            aria-label="Close modal"
          >
            <span>Esc</span>
            <X size={14} strokeWidth={2.3} aria-hidden="true" />
          </button>
        </header>

        {/* 2-Step Progress Rail */}
        <WizardProgressBar
          steps={WIZARD_STEPS}
          currentStep={currentStep}
          onJumpToStep={handleJumpToStep}
          isImportOpen={isImportOpen}
          onCloseImport={() => setIsImportOpen(false)}
        />

        {/* Scrollable Viewport */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4 no-scrollbar bg-[var(--chef-bg)]">
          {isImportOpen ? (
            <SmartPasteStep
              importMode={importMode}
              setImportMode={setImportMode}
              videoUrl={importVideoUrl}
              setVideoUrl={setImportVideoUrl}
              rawText={rawText}
              setRawText={setRawText}
              isAiParsing={isAiParsing}
              onAiParse={handleAiParse}
              onUrlParse={handleUrlParse}
            />
          ) : currentStep === 1 ? (
            <GeneralInfoStep
              formData={formData}
              setFormData={setFormData}
              cuisines={CUISINES}
              courses={COURSES}
              difficulties={DIFFICULTIES}
              isValid={isDetailsValid}
              titleError={titleError}
              titleInputRef={titleInputRef}
              onClearTitleError={() => setTitleError("")}
              onToggleDietary={handleToggleDietary}
              onOpenImport={() => setIsImportOpen(true)}
              onAdvance={handleNextStep}
            />
          ) : (
            <ReviewStep formData={formData} />
          )}
        </div>

        {/* Footer Command Bar (or Thumb-Zone Discard Confirmation) */}
        {confirmDiscard ? (
          <footer
            role="alert"
            className="px-5 sm:px-6 py-3.5 border-t border-[#9A3412]/25 bg-[#FDF2EC] flex flex-wrap items-center justify-between gap-3 shrink-0"
          >
            <p className="text-[13px] font-semibold text-[#7C2D12]">
              Discard unsaved recipe draft?
            </p>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleDiscardConfirm}
                className={`h-11 sm:h-9 px-3.5 rounded-[0.48em] bg-[#9A3412] hover:bg-[#7C2D12] text-[var(--chef-bg)] text-xs font-semibold transition-colors cursor-pointer ${FOCUS_RING}`}
              >
                Discard
              </button>
              <button
                ref={keepEditingRef}
                type="button"
                onClick={() => setConfirmDiscard(false)}
                className={`h-11 sm:h-9 px-3.5 rounded-[0.48em] border border-[var(--chef-border)] bg-[var(--chef-surface)] hover:bg-[var(--chef-surface-warm)] text-[var(--chef-ink)] text-xs font-semibold transition-colors cursor-pointer ${FOCUS_RING}`}
              >
                Keep Editing
              </button>
            </div>
          </footer>
        ) : (
          <footer className="px-5 sm:px-6 py-3.5 border-t border-[var(--chef-border-subtle)] bg-[var(--chef-surface)] flex items-center justify-between gap-3 shrink-0">
            <div className="flex items-center gap-2.5">
              {isImportOpen || currentStep > 1 ? (
                <button
                  type="button"
                  onClick={handlePrevStep}
                  disabled={isAiParsing || loading}
                  className={`h-11 sm:h-10 px-3.5 rounded-[0.48em] border border-[var(--chef-border)] bg-[var(--chef-surface)] hover:bg-[var(--chef-surface-warm)] text-[var(--chef-ink)] text-[13px] font-semibold flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-40 ${FOCUS_RING}`}
                >
                  <ArrowLeft size={14} aria-hidden="true" />
                  <span>{isImportOpen ? "Back to Details" : "Back"}</span>
                </button>
              ) : (
                <button
                  type="button"
                  disabled={loading || isAiParsing}
                  onClick={handleRequestClose}
                  className={`h-11 sm:h-10 px-3.5 rounded-[0.48em] border border-[var(--chef-border)] bg-[var(--chef-surface)] hover:bg-[var(--chef-surface-warm)] text-[var(--chef-ink-muted)] hover:text-[var(--chef-ink)] text-[13px] font-semibold transition-colors cursor-pointer disabled:opacity-40 ${FOCUS_RING}`}
                >
                  Cancel
                </button>
              )}

              {!isImportOpen && (
                <span className="hidden sm:inline-block text-xs font-medium text-[var(--chef-ink-muted)]">
                  {isDetailsValid ? "Ready to save" : "Title required"}
                </span>
              )}
            </div>

            {!isImportOpen && (
              <div className="flex items-center gap-2">
                {currentStep === 1 ? (
                  <>
                    <button
                      type="button"
                      onClick={handleSubmit}
                      disabled={loading || isAiParsing || !isDetailsValid}
                      className={`h-11 sm:h-10 px-3.5 rounded-[0.48em] border border-[var(--chef-border)] bg-[var(--chef-surface)] hover:bg-[var(--chef-surface-warm)] text-[var(--chef-ink)] font-semibold text-[13px] flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-40 ${FOCUS_RING}`}
                      title="Save directly without reviewing"
                    >
                      {loading ? (
                        <Loader2
                          size={14}
                          className="animate-spin"
                          aria-hidden="true"
                        />
                      ) : (
                        <Check
                          size={14}
                          strokeWidth={2.5}
                          aria-hidden="true"
                          className="text-[var(--chef-accent-text)]"
                        />
                      )}
                      <span>Quick Save</span>
                    </button>

                    <button
                      type="button"
                      onClick={handleNextStep}
                      className={`h-11 sm:h-10 px-4 rounded-[0.48em] bg-[var(--chef-ink)] hover:bg-[var(--chef-accent-hover)] text-[var(--chef-bg)] font-semibold text-[13px] flex items-center gap-1.5 transition-colors cursor-pointer ${FOCUS_RING}`}
                    >
                      <span>Review</span>
                      <ArrowRight size={14} aria-hidden="true" />
                    </button>
                  </>
                ) : (
                  <button
                    type="button"
                    onClick={handleSubmit}
                    disabled={loading || isAiParsing || !isDetailsValid}
                    className={`h-11 sm:h-10 px-5 rounded-[0.48em] bg-[var(--chef-ink)] hover:bg-[var(--chef-accent-hover)] text-[var(--chef-bg)] font-semibold text-[13px] transition-colors cursor-pointer disabled:opacity-40 flex items-center gap-1.5 ${FOCUS_RING}`}
                  >
                    {loading ? (
                      <>
                        <Loader2
                          size={14}
                          className="animate-spin"
                          aria-hidden="true"
                        />
                        <span>Saving…</span>
                      </>
                    ) : (
                      <>
                        <Check
                          size={14}
                          strokeWidth={2.5}
                          aria-hidden="true"
                        />
                        <span>Save Recipe</span>
                      </>
                    )}
                  </button>
                )}
              </div>
            )}
          </footer>
        )}
      </div>
    </div>
  );
};

export default AddRecipeModal;
