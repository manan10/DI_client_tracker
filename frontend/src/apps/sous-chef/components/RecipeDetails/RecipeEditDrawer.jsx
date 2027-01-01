import React, { useState, useEffect, useRef, useId, useCallback } from "react";
import {
  X,
  Check,
  Loader2,
  Plus,
  Trash2,
  ArrowUp,
  ArrowDown,
  Timer,
  Lightbulb,
  Wand2,
  Link2,
  ClipboardPaste,
  Youtube,
  Instagram,
  Image as ImageIcon,
  Video,
  Sparkles,
  ArrowRight,
  RefreshCw,
} from "lucide-react";
import { useApi } from "../../../../shared/hooks/useApi";
import { toast } from "sonner";
import CustomDropdown from "../wizard/CustomDropdown";
import "../../styles/theme.css";
import "../../styles/font.css";

const FOCUS_RING =
  "focus-visible:outline-2 focus-visible:outline-[var(--chef-ink)] focus-visible:outline-offset-2";

const FOCUSABLE_SELECTOR =
  'a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])';

let uidCounter = 0;
const nextUid = () => `uid-${++uidCounter}`;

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

const DIETARY_OPTIONS = [
  { key: "isVegetarian", code: "VEG", label: "Vegetarian" },
  { key: "isJain", code: "J", label: "Jain Friendly" },
  { key: "isSwaminarayan", code: "SW", label: "Swaminarayan" },
  { key: "isVegan", code: "VG", label: "Vegan" },
  { key: "isGlutenFree", code: "GF", label: "Gluten-Free" },
];

const SECTION_META = {
  photo: {
    badge: "Media Asset",
    title: "Cover Photo",
    subtitle: "Update the recipe thumbnail image URL",
  },
  video: {
    badge: "Media Asset",
    title: "Video Embed",
    subtitle: "Link a YouTube video or Instagram Reel",
  },
  details: {
    badge: "Core Metadata",
    title: "Recipe Details",
    subtitle: "Title, description, cuisine, course & dietary tags",
  },
  stats: {
    badge: "Telemetry",
    title: "Timings & Portions",
    subtitle: "Prep time, cook time, base servings & difficulty",
  },
  ingredients: {
    badge: "Pantry & Prep",
    title: "Ingredients List",
    subtitle: "Add, update, or remove recipe ingredients",
  },
  steps: {
    badge: "Cooking Method",
    title: "Preparation Steps",
    subtitle: "Edit instructions, timers, chef notes & step order",
  },
  import: {
    badge: "AI Importer",
    title: "Extract Recipe Details",
    subtitle: "Pull details from a YouTube/Reel link or paste text",
  },
};

const RecipeEditDrawer = ({ isOpen, section, recipe, onClose, onSaved }) => {
  const { request } = useApi();
  const [saving, setSaving] = useState(false);

  const [shouldRender, setShouldRender] = useState(false);
  const [isVisible, setIsVisible] = useState(false);

  // Section form states
  const [coverImage, setCoverImage] = useState("");
  const [failedPreviewSrc, setFailedPreviewSrc] = useState(null);
  const [videoUrl, setVideoUrl] = useState("");
  const [details, setDetails] = useState({
    title: "",
    description: "",
    cuisine: "North Indian",
    courseType: "Main Course",
    tags: "",
    dietaryFlags: {},
  });
  const [stats, setStats] = useState({
    prepTimeMinutes: 0,
    cookTimeMinutes: 0,
    baseServings: 4,
    difficulty: "Medium",
  });
  const [ingredients, setIngredients] = useState([]);
  const [instructions, setInstructions] = useState([]);

  // AI Import states
  const [importMode, setImportMode] = useState("url");
  const [linkInput, setLinkInput] = useState("");
  const [rawText, setRawText] = useState("");
  const [isAiParsing, setIsAiParsing] = useState(false);
  const [extractedPreview, setExtractedPreview] = useState(null);
  const [extractApplyOptions, setExtractApplyOptions] = useState({
    overwriteDetails: true,
    overwriteIngredients: true,
    overwriteSteps: true,
  });

  const headingId = useId();
  const photoInputId = useId();
  const videoInputId = useId();
  const titleInputId = useId();
  const descInputId = useId();
  const tagsInputId = useId();
  const prepInputId = useId();
  const cookInputId = useId();
  const servingsInputId = useId();
  const importUrlInputId = useId();
  const importTextInputId = useId();
  const urlTabId = useId();
  const textTabId = useId();
  const urlPanelId = useId();
  const textPanelId = useId();

  const dialogRef = useRef(null);
  const previousFocusRef = useRef(null);
  const urlTabRef = useRef(null);
  const textTabRef = useRef(null);

  // Smooth open/close lifecycle + scroll lock restoration + focus management
  useEffect(() => {
    let rafId;
    let closeTimer;

    if (isOpen && section && recipe) {
      previousFocusRef.current = document.activeElement;
      const prevOverflow = document.body.style.overflow;
      document.body.style.overflow = "hidden";
      setShouldRender(true);

      rafId = requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          setIsVisible(true);
          dialogRef.current?.focus();
        });
      });

      return () => {
        if (rafId) cancelAnimationFrame(rafId);
        document.body.style.overflow = prevOverflow;
      };
    }

    setIsVisible(false);
    closeTimer = setTimeout(() => {
      setShouldRender(false);
      if (previousFocusRef.current instanceof HTMLElement) {
        previousFocusRef.current.focus();
        previousFocusRef.current = null;
      }
    }, 300);

    return () => {
      if (closeTimer) clearTimeout(closeTimer);
    };
  }, [isOpen, section, recipe]);

  const handleClose = useCallback(() => {
    if (!saving && !isAiParsing) {
      onClose();
    }
  }, [saving, isAiParsing, onClose]);

  // Escape & Tab focus trap inside dialog
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e) => {
      if (e.key === "Escape") {
        e.preventDefault();
        handleClose();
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
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, handleClose]);

  // Hydrate form state when opened
  useEffect(() => {
    if (!isOpen || !section || !recipe) return;

    if (section === "photo") {
      setCoverImage(recipe.coverImage || "");
      setFailedPreviewSrc(null);
    } else if (section === "video") {
      setVideoUrl(recipe.video?.rawUrl || recipe.video?.embedUrl || "");
    } else if (section === "details") {
      setDetails({
        title: recipe.title || "",
        description: recipe.description || "",
        cuisine: recipe.cuisine || "North Indian",
        courseType: recipe.courseType || "Main Course",
        tags: Array.isArray(recipe.tags) ? recipe.tags.join(", ") : "",
        dietaryFlags: {
          isVegetarian: recipe.dietaryFlags?.isVegetarian ?? true,
          isJain: recipe.dietaryFlags?.isJain ?? false,
          isSwaminarayan: recipe.dietaryFlags?.isSwaminarayan ?? false,
          isVegan: recipe.dietaryFlags?.isVegan ?? false,
          isGlutenFree: recipe.dietaryFlags?.isGlutenFree ?? false,
        },
      });
    } else if (section === "stats") {
      setStats({
        prepTimeMinutes: recipe.prepTimeMinutes || 0,
        cookTimeMinutes: recipe.cookTimeMinutes || 0,
        baseServings: recipe.baseServings || 4,
        difficulty: recipe.difficulty || "Medium",
      });
    } else if (section === "ingredients") {
      setIngredients(
        recipe.ingredients && recipe.ingredients.length > 0
          ? recipe.ingredients.map((ing) => ({
              _uid: nextUid(),
              name: ing.name || "",
              quantity: ing.quantity ?? 1,
              unit: ing.unit || "",
              isPantryStaple: Boolean(ing.isPantryStaple),
              notes: ing.notes || "",
            }))
          : [
              {
                _uid: nextUid(),
                name: "",
                quantity: 1,
                unit: "cup",
                isPantryStaple: false,
                notes: "",
              },
            ]
      );
    } else if (section === "steps") {
      setInstructions(
        recipe.instructions && recipe.instructions.length > 0
          ? recipe.instructions.map((s, i) => ({
              _uid: nextUid(),
              stepNumber: s.stepNumber || i + 1,
              title: s.title || "",
              instruction: s.instruction || "",
              timerDurationSeconds: s.timerDurationSeconds || 0,
              chefTip: s.chefTip || "",
            }))
          : [
              {
                _uid: nextUid(),
                stepNumber: 1,
                title: "",
                instruction: "",
                timerDurationSeconds: 0,
                chefTip: "",
              },
            ]
      );
    } else if (section === "import") {
      setExtractedPreview(null);
      setLinkInput("");
      setRawText("");
    }
  }, [isOpen, section, recipe]);

  if (!shouldRender || !section || !recipe) return null;

  const meta = SECTION_META[section] || SECTION_META.details;

  const handleSave = async (e) => {
    if (e) e.preventDefault();
    let payload = {};

    if (section === "photo") {
      payload = { coverImage: coverImage.trim() };
    } else if (section === "video") {
      payload = { videoUrl: videoUrl.trim() };
    } else if (section === "details") {
      if (!details.title.trim()) {
        toast.error("Recipe title cannot be empty");
        return;
      }
      payload = {
        title: details.title.trim(),
        description: details.description.trim(),
        cuisine: details.cuisine,
        courseType: details.courseType,
        dietaryFlags: details.dietaryFlags,
        tags: details.tags
          ? details.tags
              .split(",")
              .map((t) => t.trim())
              .filter(Boolean)
          : [],
      };
    } else if (section === "stats") {
      payload = {
        prepTimeMinutes: Math.max(0, Number(stats.prepTimeMinutes) || 0),
        cookTimeMinutes: Math.max(0, Number(stats.cookTimeMinutes) || 0),
        baseServings: Math.max(1, Number(stats.baseServings) || 4),
        difficulty: stats.difficulty,
      };
    } else if (section === "ingredients") {
      const cleaned = ingredients
        .filter((ing) => ing.name && ing.name.trim() !== "")
        .map((ing) => ({
          name: ing.name.trim(),
          quantity: Math.max(0, Number(ing.quantity) || 0),
          unit: ing.unit ? ing.unit.trim() : "",
          isPantryStaple: Boolean(ing.isPantryStaple),
          notes: ing.notes ? ing.notes.trim() : "",
        }));

      if (cleaned.length === 0) {
        toast.error("Add at least one named ingredient");
        return;
      }
      payload = { ingredients: cleaned };
    } else if (section === "steps") {
      const cleaned = instructions
        .filter((step) => step.instruction && step.instruction.trim() !== "")
        .map((step, idx) => ({
          stepNumber: idx + 1,
          title: step.title ? step.title.trim() : "",
          instruction: step.instruction.trim(),
          timerDurationSeconds: Math.max(
            0,
            Number(step.timerDurationSeconds) || 0
          ),
          chefTip: step.chefTip ? step.chefTip.trim() : "",
        }));

      if (cleaned.length === 0) {
        toast.error("Add at least one cooking instruction");
        return;
      }
      payload = { instructions: cleaned };
    } else if (section === "import") {
      if (!extractedPreview) {
        toast.error("Extract recipe details first");
        return;
      }
      const p = extractedPreview;
      if (extractApplyOptions.overwriteDetails) {
        if (p.title) payload.title = p.title;
        if (p.description) payload.description = p.description;
        if (p.cuisine) payload.cuisine = p.cuisine;
        if (p.courseType) payload.courseType = p.courseType;
        if (p.difficulty) payload.difficulty = p.difficulty;
        if (p.baseServings) payload.baseServings = p.baseServings;
        if (p.prepTimeMinutes !== undefined)
          payload.prepTimeMinutes = p.prepTimeMinutes;
        if (p.cookTimeMinutes !== undefined)
          payload.cookTimeMinutes = p.cookTimeMinutes;
        if (p.dietaryFlags) payload.dietaryFlags = p.dietaryFlags;
        if (Array.isArray(p.tags) && p.tags.length > 0) payload.tags = p.tags;
        if (p.videoUrl) payload.videoUrl = p.videoUrl;
      }
      if (
        extractApplyOptions.overwriteIngredients &&
        Array.isArray(p.ingredients) &&
        p.ingredients.length > 0
      ) {
        payload.ingredients = p.ingredients;
      }
      if (
        extractApplyOptions.overwriteSteps &&
        Array.isArray(p.instructions) &&
        p.instructions.length > 0
      ) {
        payload.instructions = p.instructions.map((s, idx) => ({
          ...s,
          stepNumber: idx + 1,
        }));
      }
    }

    setSaving(true);
    try {
      const response = await request(`/recipes/${recipe._id}`, "PUT", payload);
      if (response && (response.success || response.data)) {
        const updated = response.data || response;
        toast.success(`${meta.title} updated`);
        onSaved(updated);
        onClose();
      } else {
        toast.error(response?.message || "Failed to save changes");
      }
    } catch (err) {
      toast.error(err?.message || "Server error while saving");
    } finally {
      setSaving(false);
    }
  };

  const handleExtractUrl = async (e) => {
    e.preventDefault();
    if (!linkInput.trim()) {
      toast.error("Please enter a YouTube or Instagram URL");
      return;
    }
    setIsAiParsing(true);
    try {
      const response = await request("/recipes/parse-url", "POST", {
        url: linkInput.trim(),
      });
      if (response && (response.success || response.data)) {
        const parsed = response.data || response;
        setExtractedPreview({
          ...parsed,
          videoUrl: response.videoUrl || linkInput.trim(),
        });
        toast.success("Extracted details from video link!");
      } else {
        toast.error(response?.message || "Could not extract details from link");
      }
    } catch (err) {
      toast.error(
        err?.message || "Could not read video link. Try pasting text instead."
      );
    } finally {
      setIsAiParsing(false);
    }
  };

  const handleExtractText = async () => {
    if (!rawText.trim()) {
      toast.error("Please paste recipe text first");
      return;
    }
    setIsAiParsing(true);
    try {
      const response = await request("/recipes/parse", "POST", { rawText });
      if (response && (response.success || response.data)) {
        const parsed = response.data || response;
        setExtractedPreview(parsed);
        toast.success("Extracted details from recipe text!");
      } else {
        toast.error(response?.message || "Could not read recipe text");
      }
    } catch (err) {
      toast.error(err?.message || "Failed to reach parser service");
    } finally {
      setIsAiParsing(false);
    }
  };

  const addIngredient = () =>
    setIngredients((prev) => [
      ...prev,
      {
        _uid: nextUid(),
        name: "",
        quantity: 1,
        unit: "",
        isPantryStaple: false,
        notes: "",
      },
    ]);

  const removeIngredient = (idx) => {
    if (ingredients.length <= 1) {
      toast.error("At least one ingredient is required");
      return;
    }
    setIngredients((prev) => prev.filter((_, i) => i !== idx));
  };

  const updateIngredient = (idx, field, val) => {
    setIngredients((prev) => {
      const next = [...prev];
      next[idx] = { ...next[idx], [field]: val };
      return next;
    });
  };

  const addStep = () =>
    setInstructions((prev) => [
      ...prev,
      {
        _uid: nextUid(),
        stepNumber: prev.length + 1,
        title: "",
        instruction: "",
        timerDurationSeconds: 0,
        chefTip: "",
      },
    ]);

  const removeStep = (idx) => {
    if (instructions.length <= 1) {
      toast.error("At least one cooking step is required");
      return;
    }
    setInstructions((prev) =>
      prev
        .filter((_, i) => i !== idx)
        .map((s, i) => ({ ...s, stepNumber: i + 1 }))
    );
  };

  const moveStep = (idx, dir) => {
    const target = idx + dir;
    if (target < 0 || target >= instructions.length) return;
    setInstructions((prev) => {
      const next = [...prev];
      const temp = next[idx];
      next[idx] = next[target];
      next[target] = temp;
      return next.map((s, i) => ({ ...s, stepNumber: i + 1 }));
    });
  };

  const updateStep = (idx, field, val) => {
    setInstructions((prev) => {
      const next = [...prev];
      next[idx] = { ...next[idx], [field]: val };
      return next;
    });
  };

  const handleImportTabKeyDown = (e) => {
    if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
      e.preventDefault();
      const next = importMode === "url" ? "text" : "url";
      setImportMode(next);
      requestAnimationFrame(() => {
        (next === "url" ? urlTabRef.current : textTabRef.current)?.focus();
      });
    }
  };

  const showCoverPreview =
    Boolean(coverImage.trim()) && failedPreviewSrc !== coverImage.trim();

  return (
    <div
      style={{ fontFamily: '"Familjen Grotesk", system-ui, sans-serif' }}
      className={`fixed inset-0 z-50 flex items-end sm:items-stretch sm:justify-end transition-opacity duration-300 ease-out ${
        isVisible
          ? "opacity-100 pointer-events-auto"
          : "opacity-0 pointer-events-none"
      }`}
    >
      {/* Backdrop */}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-stone-950/60 backdrop-blur-xs transition-opacity duration-300"
        onClick={handleClose}
      />

      {/* Drawer */}
      <div
        ref={dialogRef}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-labelledby={headingId}
        style={{
          transitionTimingFunction: "cubic-bezier(0.22, 1, 0.36, 1)",
        }}
        className={`relative z-10 w-full sm:w-[580px] max-h-[92vh] sm:max-h-full h-[88vh] sm:h-full flex flex-col rounded-t-[1em] sm:rounded-tr-none sm:rounded-l-[0.75em] bg-[var(--chef-bg)] border-t sm:border-t-0 sm:border-l border-[var(--chef-border)] text-[var(--chef-ink)] shadow-[0_24px_64px_rgba(18,14,12,0.32)] overflow-hidden outline-none transform transition-transform duration-300 will-change-transform ${
          isVisible
            ? "translate-y-0 sm:translate-x-0"
            : "translate-y-full sm:translate-y-0 sm:translate-x-full"
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Mobile Sheet Grab Indicator */}
        <div
          aria-hidden="true"
          className="sm:hidden flex justify-center pt-2 pb-1 bg-[var(--chef-surface)] shrink-0"
        >
          <span className="w-10 h-1 rounded-full bg-[var(--chef-border)]" />
        </div>

        {/* Drawer Header */}
        <header className="px-5 sm:px-6 pt-2 sm:pt-4 pb-3.5 border-b border-[var(--chef-border-subtle)] bg-[var(--chef-surface)] flex items-start justify-between gap-4 shrink-0">
          <div className="min-w-0 space-y-1">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="px-2 py-0.5 rounded-[0.42em] text-[11px] font-semibold bg-[var(--chef-accent-glow)] text-[var(--chef-accent-text)] border border-[var(--chef-border-subtle)]">
                {meta.badge}
              </span>
              <span className="text-xs font-medium text-[var(--chef-ink-muted)] truncate">
                · {recipe.title}
              </span>
            </div>

            <h2
              id={headingId}
              style={{
                fontFamily: '"Bricolage Grotesque", system-ui, sans-serif',
                fontWeight: 575,
                letterSpacing: "-0.025em",
              }}
              className="text-2xl sm:text-[28px] text-[var(--chef-ink)] leading-tight"
            >
              {meta.title}
            </h2>
            <p className="text-xs text-[var(--chef-ink-muted)]">
              {meta.subtitle}
            </p>
          </div>

          <button
            type="button"
            disabled={saving || isAiParsing}
            onClick={handleClose}
            aria-label="Close drawer"
            className={`h-11 sm:h-9 px-3 rounded-[0.48em] border border-[var(--chef-border)] bg-[var(--chef-surface)] hover:bg-[var(--chef-surface-warm)] text-[var(--chef-ink-muted)] hover:text-[var(--chef-ink)] flex items-center gap-1 text-xs font-semibold transition-colors cursor-pointer shrink-0 ${FOCUS_RING}`}
          >
            <span className="hidden sm:inline">Esc</span>
            <X size={14} strokeWidth={2.3} aria-hidden="true" />
          </button>
        </header>

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4 no-scrollbar bg-[var(--chef-bg)]">
          {/* 1. COVER PHOTO EDITOR */}
          {section === "photo" && (
            <div className="space-y-4">
              <div className="rounded-[0.75em] border border-[var(--chef-border-subtle)] bg-[var(--chef-surface)] p-4 sm:p-5 space-y-4">
                <div className="space-y-1.5">
                  <label
                    htmlFor={photoInputId}
                    className="text-xs font-semibold text-[var(--chef-ink)] flex items-center gap-1.5"
                  >
                    <ImageIcon
                      size={13}
                      aria-hidden="true"
                      className="text-[var(--chef-accent-text)]"
                    />
                    <span>Cover Image URL</span>
                  </label>
                  <input
                    id={photoInputId}
                    type="url"
                    value={coverImage}
                    onChange={(e) => {
                      setCoverImage(e.target.value);
                      setFailedPreviewSrc(null);
                    }}
                    placeholder="https://images.unsplash.com/..."
                    className={`w-full h-11 sm:h-10 px-3 rounded-[0.48em] border border-[var(--chef-border)] bg-[var(--chef-bg)] text-[13px] text-[var(--chef-ink)] placeholder:text-[var(--chef-ink-muted)] focus:border-[var(--chef-ink)] ${FOCUS_RING}`}
                  />
                </div>

                <div className="space-y-2">
                  <span className="text-xs font-semibold text-[var(--chef-ink-muted)] block">
                    Live Preview
                  </span>
                  <div className="w-full aspect-video rounded-[0.48em] bg-[var(--chef-ink)] overflow-hidden border border-[var(--chef-border-subtle)] flex items-center justify-center">
                    {showCoverPreview ? (
                      <img
                        src={coverImage.trim()}
                        alt="Cover preview"
                        className="w-full h-full object-cover"
                        onError={() => setFailedPreviewSrc(coverImage.trim())}
                      />
                    ) : (
                      <span className="text-xs text-[var(--chef-bg)]/80">
                        {coverImage.trim()
                          ? "Could not load image preview"
                          : "No image URL entered"}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* 2. VIDEO URL EDITOR */}
          {section === "video" && (
            <div className="rounded-[0.75em] border border-[var(--chef-border-subtle)] bg-[var(--chef-surface)] p-4 sm:p-5 space-y-2">
              <label
                htmlFor={videoInputId}
                className="text-xs font-semibold text-[var(--chef-ink)] flex items-center gap-1.5"
              >
                <Video
                  size={13}
                  aria-hidden="true"
                  className="text-[var(--chef-accent-text)]"
                />
                <span>YouTube or Instagram Reel URL</span>
              </label>
              <input
                id={videoInputId}
                type="url"
                value={videoUrl}
                onChange={(e) => setVideoUrl(e.target.value)}
                placeholder="https://www.youtube.com/watch?v=... or https://www.instagram.com/reel/..."
                className={`w-full h-11 sm:h-10 px-3 rounded-[0.48em] border border-[var(--chef-border)] bg-[var(--chef-bg)] text-[13px] text-[var(--chef-ink)] placeholder:text-[var(--chef-ink-muted)] focus:border-[var(--chef-ink)] ${FOCUS_RING}`}
              />
              <p className="text-xs text-[var(--chef-ink-muted)]">
                Leave blank and save if you want to remove the embedded video.
              </p>
            </div>
          )}

          {/* 3. CORE DETAILS EDITOR */}
          {section === "details" && (
            <div className="space-y-4">
              <div className="rounded-[0.75em] border border-[var(--chef-border-subtle)] bg-[var(--chef-surface)] p-4 sm:p-5 space-y-4">
                <div className="space-y-1.5">
                  <label
                    htmlFor={titleInputId}
                    className="block text-xs font-semibold text-[var(--chef-ink)]"
                  >
                    Recipe Title *
                  </label>
                  <input
                    id={titleInputId}
                    type="text"
                    value={details.title}
                    onChange={(e) =>
                      setDetails({ ...details, title: e.target.value })
                    }
                    className={`w-full h-11 sm:h-10 px-3 rounded-[0.48em] border border-[var(--chef-border)] bg-[var(--chef-bg)] text-[14px] font-semibold text-[var(--chef-ink)] focus:border-[var(--chef-ink)] ${FOCUS_RING}`}
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <CustomDropdown
                    label="Cuisine"
                    value={details.cuisine}
                    options={CUISINES}
                    onChange={(val) => setDetails({ ...details, cuisine: val })}
                  />
                  <CustomDropdown
                    label="Course Type"
                    value={details.courseType}
                    options={COURSES}
                    onChange={(val) =>
                      setDetails({ ...details, courseType: val })
                    }
                  />
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor={descInputId}
                    className="block text-xs font-semibold text-[var(--chef-ink)]"
                  >
                    Description
                  </label>
                  <textarea
                    id={descInputId}
                    rows={3}
                    value={details.description}
                    onChange={(e) =>
                      setDetails({ ...details, description: e.target.value })
                    }
                    className={`w-full p-3 rounded-[0.48em] border border-[var(--chef-border)] bg-[var(--chef-bg)] text-[13.5px] text-[var(--chef-ink)] focus:border-[var(--chef-ink)] leading-relaxed resize-none ${FOCUS_RING}`}
                  />
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor={tagsInputId}
                    className="block text-xs font-semibold text-[var(--chef-ink)]"
                  >
                    Tags (Comma Separated)
                  </label>
                  <input
                    id={tagsInputId}
                    type="text"
                    value={details.tags}
                    onChange={(e) =>
                      setDetails({ ...details, tags: e.target.value })
                    }
                    placeholder="Comfort Food, Kathiyawadi, Quick Dinner"
                    className={`w-full h-11 sm:h-10 px-3 rounded-[0.48em] border border-[var(--chef-border)] bg-[var(--chef-bg)] text-[13px] text-[var(--chef-ink)] placeholder:text-[var(--chef-ink-muted)] focus:border-[var(--chef-ink)] ${FOCUS_RING}`}
                  />
                </div>
              </div>

              <div className="rounded-[0.75em] border border-[var(--chef-border-subtle)] bg-[var(--chef-surface)] p-4 sm:p-5 space-y-2.5">
                <span className="text-xs font-semibold text-[var(--chef-ink)] block">
                  Dietary Compatibility
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {DIETARY_OPTIONS.map(({ key, code, label }) => {
                    const active = Boolean(details.dietaryFlags?.[key]);
                    return (
                      <button
                        key={key}
                        type="button"
                        aria-pressed={active}
                        onClick={() =>
                          setDetails({
                            ...details,
                            dietaryFlags: {
                              ...details.dietaryFlags,
                              [key]: !active,
                            },
                          })
                        }
                        className={`flex items-center justify-between min-h-11 sm:min-h-10 px-3 py-2 rounded-[0.48em] border text-left transition-colors cursor-pointer ${FOCUS_RING} ${
                          active
                            ? "bg-[var(--chef-accent-glow)] border-[var(--chef-accent-text)]/50 text-[var(--chef-ink)] font-semibold"
                            : "bg-[var(--chef-bg)] border-[var(--chef-border-subtle)] text-[var(--chef-ink-muted)] hover:bg-[var(--chef-surface-warm)] hover:text-[var(--chef-ink)] font-medium"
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
                          className={`w-4 h-4 rounded-[0.28em] flex items-center justify-center border shrink-0 ${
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
            </div>
          )}

          {/* 4. TELEMETRY / TIMINGS EDITOR */}
          {section === "stats" && (
            <div className="rounded-[0.75em] border border-[var(--chef-border-subtle)] bg-[var(--chef-surface)] p-4 sm:p-5 space-y-5">
              <div className="grid grid-cols-3 gap-3">
                <div className="space-y-1.5">
                  <label
                    htmlFor={prepInputId}
                    className="text-xs font-semibold text-[var(--chef-ink)] block"
                  >
                    Prep (mins)
                  </label>
                  <input
                    id={prepInputId}
                    type="number"
                    min="0"
                    value={stats.prepTimeMinutes}
                    onChange={(e) =>
                      setStats({ ...stats, prepTimeMinutes: e.target.value })
                    }
                    className={`w-full h-11 sm:h-10 px-3 rounded-[0.48em] border border-[var(--chef-border)] bg-[var(--chef-bg)] text-sm font-semibold text-center text-[var(--chef-ink)] tabular-nums focus:border-[var(--chef-ink)] ${FOCUS_RING}`}
                  />
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor={cookInputId}
                    className="text-xs font-semibold text-[var(--chef-ink)] block"
                  >
                    Cook (mins)
                  </label>
                  <input
                    id={cookInputId}
                    type="number"
                    min="0"
                    value={stats.cookTimeMinutes}
                    onChange={(e) =>
                      setStats({ ...stats, cookTimeMinutes: e.target.value })
                    }
                    className={`w-full h-11 sm:h-10 px-3 rounded-[0.48em] border border-[var(--chef-border)] bg-[var(--chef-bg)] text-sm font-semibold text-center text-[var(--chef-ink)] tabular-nums focus:border-[var(--chef-ink)] ${FOCUS_RING}`}
                  />
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor={servingsInputId}
                    className="text-xs font-semibold text-[var(--chef-ink)] block"
                  >
                    Servings
                  </label>
                  <input
                    id={servingsInputId}
                    type="number"
                    min="1"
                    value={stats.baseServings}
                    onChange={(e) =>
                      setStats({ ...stats, baseServings: e.target.value })
                    }
                    className={`w-full h-11 sm:h-10 px-3 rounded-[0.48em] border border-[var(--chef-border)] bg-[var(--chef-bg)] text-sm font-semibold text-center text-[var(--chef-accent-text)] tabular-nums focus:border-[var(--chef-ink)] ${FOCUS_RING}`}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <span className="text-xs font-semibold text-[var(--chef-ink)] block">
                  Difficulty Level
                </span>
                <div className="grid grid-cols-3 gap-2.5">
                  {DIFFICULTIES.map((d) => {
                    const active = stats.difficulty === d.label;
                    return (
                      <button
                        key={d.label}
                        type="button"
                        aria-pressed={active}
                        onClick={() =>
                          setStats({ ...stats, difficulty: d.label })
                        }
                        className={`p-3 rounded-[0.48em] border text-left transition-colors cursor-pointer ${FOCUS_RING} ${
                          active
                            ? "bg-[var(--chef-ink)] text-[var(--chef-bg)] border-[var(--chef-ink)]"
                            : "bg-[var(--chef-bg)] border-[var(--chef-border-subtle)] text-[var(--chef-ink)] hover:bg-[var(--chef-surface-warm)]"
                        }`}
                      >
                        <div className="font-semibold text-[13px]">
                          {d.label}
                        </div>
                        <div
                          className={`text-[11px] mt-0.5 ${
                            active
                              ? "text-[var(--chef-bg)]/80"
                              : "text-[var(--chef-ink-muted)]"
                          }`}
                        >
                          {d.desc}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* 5. INGREDIENTS LIST EDITOR */}
          {section === "ingredients" && (
            <div className="space-y-3.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-[var(--chef-ink-muted)]">
                  Total Items: {ingredients.length}
                </span>
                <button
                  type="button"
                  onClick={addIngredient}
                  className={`h-11 sm:h-9 px-3 rounded-[0.48em] bg-[var(--chef-ink)] hover:bg-[var(--chef-accent-hover)] text-[var(--chef-bg)] font-semibold text-xs flex items-center gap-1.5 cursor-pointer ${FOCUS_RING}`}
                >
                  <Plus size={14} strokeWidth={2.5} aria-hidden="true" />
                  <span>Add Item</span>
                </button>
              </div>

              <div className="space-y-2.5">
                {ingredients.map((ing, idx) => (
                  <div
                    key={ing._uid || idx}
                    className="p-3.5 rounded-[0.75em] border border-[var(--chef-border-subtle)] bg-[var(--chef-surface)] space-y-2.5"
                  >
                    <div className="flex items-center gap-2">
                      <span className="w-7 h-7 rounded-[0.42em] bg-[var(--chef-surface-warm)] text-[var(--chef-ink)] font-semibold text-xs flex items-center justify-center shrink-0 tabular-nums">
                        {String(idx + 1).padStart(2, "0")}
                      </span>
                      <input
                        type="text"
                        aria-label={`Ingredient ${idx + 1} name`}
                        placeholder="Ingredient name (e.g. Paneer)"
                        value={ing.name}
                        onChange={(e) =>
                          updateIngredient(idx, "name", e.target.value)
                        }
                        className={`flex-1 h-11 sm:h-9 px-2.5 rounded-[0.42em] border border-[var(--chef-border)] bg-[var(--chef-bg)] text-[13px] font-semibold text-[var(--chef-ink)] placeholder:text-[var(--chef-ink-muted)] focus:border-[var(--chef-ink)] ${FOCUS_RING}`}
                      />
                      <button
                        type="button"
                        onClick={() => removeIngredient(idx)}
                        aria-label={`Remove ingredient ${idx + 1}`}
                        title="Remove item"
                        className={`w-11 h-11 sm:w-9 sm:h-9 rounded-[0.42em] flex items-center justify-center text-[var(--chef-ink-muted)] hover:text-[#9A3412] hover:bg-[#FDF2EC] transition-colors cursor-pointer shrink-0 ${FOCUS_RING}`}
                      >
                        <Trash2 size={15} aria-hidden="true" />
                      </button>
                    </div>

                    <div className="grid grid-cols-12 gap-2 pl-9">
                      <input
                        type="number"
                        step="0.05"
                        min="0"
                        aria-label={`Ingredient ${idx + 1} quantity`}
                        placeholder="Qty"
                        value={ing.quantity}
                        onChange={(e) =>
                          updateIngredient(idx, "quantity", e.target.value)
                        }
                        className={`col-span-3 h-11 sm:h-9 px-2 rounded-[0.42em] border border-[var(--chef-border)] bg-[var(--chef-bg)] text-xs font-semibold text-center text-[var(--chef-accent-text)] tabular-nums focus:border-[var(--chef-ink)] ${FOCUS_RING}`}
                      />
                      <input
                        type="text"
                        aria-label={`Ingredient ${idx + 1} unit`}
                        placeholder="Unit (cup, g)"
                        value={ing.unit}
                        onChange={(e) =>
                          updateIngredient(idx, "unit", e.target.value)
                        }
                        className={`col-span-4 h-11 sm:h-9 px-2.5 rounded-[0.42em] border border-[var(--chef-border)] bg-[var(--chef-bg)] text-xs text-[var(--chef-ink)] placeholder:text-[var(--chef-ink-muted)] focus:border-[var(--chef-ink)] ${FOCUS_RING}`}
                      />
                      <input
                        type="text"
                        aria-label={`Ingredient ${idx + 1} prep note`}
                        placeholder="Prep note"
                        value={ing.notes || ""}
                        onChange={(e) =>
                          updateIngredient(idx, "notes", e.target.value)
                        }
                        className={`col-span-5 h-11 sm:h-9 px-2.5 rounded-[0.42em] border border-[var(--chef-border)] bg-[var(--chef-bg)] text-xs text-[var(--chef-ink-muted)] placeholder:text-[var(--chef-ink-muted)] focus:border-[var(--chef-ink)] ${FOCUS_RING}`}
                      />
                    </div>

                    <div className="pl-9 pt-0.5">
                      <button
                        type="button"
                        aria-pressed={Boolean(ing.isPantryStaple)}
                        onClick={() =>
                          updateIngredient(
                            idx,
                            "isPantryStaple",
                            !ing.isPantryStaple
                          )
                        }
                        className={`inline-flex items-center gap-1.5 min-h-8 px-2.5 rounded-[0.38em] border text-[11px] font-semibold transition-colors cursor-pointer ${FOCUS_RING} ${
                          ing.isPantryStaple
                            ? "bg-[var(--chef-accent-glow)] border-[var(--chef-accent-text)]/40 text-[var(--chef-accent-text)]"
                            : "bg-[var(--chef-surface-warm)]/60 border-[var(--chef-border-subtle)] text-[var(--chef-ink-muted)] hover:text-[var(--chef-ink)]"
                        }`}
                      >
                        <Check
                          size={11}
                          aria-hidden="true"
                          className={
                            ing.isPantryStaple ? "opacity-100" : "opacity-30"
                          }
                        />
                        <span>Pantry staple</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 6. PREPARATION STEPS EDITOR */}
          {section === "steps" && (
            <div className="space-y-3.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-[var(--chef-ink-muted)]">
                  Total Steps: {instructions.length}
                </span>
                <button
                  type="button"
                  onClick={addStep}
                  className={`h-11 sm:h-9 px-3 rounded-[0.48em] bg-[var(--chef-ink)] hover:bg-[var(--chef-accent-hover)] text-[var(--chef-bg)] font-semibold text-xs flex items-center gap-1.5 cursor-pointer ${FOCUS_RING}`}
                >
                  <Plus size={14} strokeWidth={2.5} aria-hidden="true" />
                  <span>Add Step</span>
                </button>
              </div>

              <div className="space-y-3">
                {instructions.map((step, idx) => (
                  <div
                    key={step._uid || idx}
                    className="p-4 rounded-[0.75em] border border-[var(--chef-border-subtle)] bg-[var(--chef-surface)] space-y-2.5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2 flex-1 min-w-[180px]">
                        <span className="w-7 h-7 rounded-[0.42em] bg-[var(--chef-ink)] text-[var(--chef-bg)] font-semibold text-xs flex items-center justify-center shrink-0 tabular-nums">
                          {String(idx + 1).padStart(2, "0")}
                        </span>
                        <input
                          type="text"
                          aria-label={`Step ${idx + 1} heading`}
                          placeholder="Step heading (e.g. Tempering Spices)"
                          value={step.title}
                          onChange={(e) =>
                            updateStep(idx, "title", e.target.value)
                          }
                          className={`flex-1 h-11 sm:h-9 px-2.5 rounded-[0.42em] border border-[var(--chef-border)] bg-[var(--chef-bg)] text-[13px] font-semibold text-[var(--chef-ink)] placeholder:text-[var(--chef-ink-muted)] focus:border-[var(--chef-ink)] ${FOCUS_RING}`}
                        />
                      </div>

                      <div className="flex items-center gap-1 shrink-0">
                        <div
                          className="h-11 sm:h-9 px-2 rounded-[0.42em] border border-[var(--chef-border)] bg-[var(--chef-bg)] flex items-center gap-1"
                          title="Timer in seconds"
                        >
                          <Timer
                            size={13}
                            aria-hidden="true"
                            className="text-[var(--chef-accent-text)]"
                          />
                          <input
                            type="number"
                            min="0"
                            aria-label={`Step ${idx + 1} timer seconds`}
                            placeholder="0"
                            value={step.timerDurationSeconds || ""}
                            onChange={(e) =>
                              updateStep(
                                idx,
                                "timerDurationSeconds",
                                Math.max(0, parseInt(e.target.value, 10) || 0)
                              )
                            }
                            className="w-11 bg-transparent text-xs font-semibold text-center text-[var(--chef-accent-text)] tabular-nums focus:outline-none"
                          />
                          <span className="text-[11px] text-[var(--chef-ink-muted)]">
                            s
                          </span>
                        </div>

                        <button
                          type="button"
                          disabled={idx === 0}
                          onClick={() => moveStep(idx, -1)}
                          aria-label={`Move step ${idx + 1} up`}
                          title="Move Up"
                          className={`h-11 w-10 sm:h-9 sm:w-8 rounded-[0.42em] border border-[var(--chef-border)] flex items-center justify-center text-[var(--chef-ink)] hover:bg-[var(--chef-surface-warm)] disabled:opacity-30 cursor-pointer ${FOCUS_RING}`}
                        >
                          <ArrowUp size={13} aria-hidden="true" />
                        </button>

                        <button
                          type="button"
                          disabled={idx === instructions.length - 1}
                          onClick={() => moveStep(idx, 1)}
                          aria-label={`Move step ${idx + 1} down`}
                          title="Move Down"
                          className={`h-11 w-10 sm:h-9 sm:w-8 rounded-[0.42em] border border-[var(--chef-border)] flex items-center justify-center text-[var(--chef-ink)] hover:bg-[var(--chef-surface-warm)] disabled:opacity-30 cursor-pointer ${FOCUS_RING}`}
                        >
                          <ArrowDown size={13} aria-hidden="true" />
                        </button>

                        <button
                          type="button"
                          onClick={() => removeStep(idx)}
                          aria-label={`Delete step ${idx + 1}`}
                          title="Delete Step"
                          className={`h-11 w-10 sm:h-9 sm:w-8 rounded-[0.42em] flex items-center justify-center text-[var(--chef-ink-muted)] hover:text-[#9A3412] hover:bg-[#FDF2EC] cursor-pointer ${FOCUS_RING}`}
                        >
                          <Trash2 size={14} aria-hidden="true" />
                        </button>
                      </div>
                    </div>

                    <textarea
                      rows={3}
                      aria-label={`Step ${idx + 1} instruction`}
                      placeholder="Write detailed instructions..."
                      value={step.instruction}
                      onChange={(e) =>
                        updateStep(idx, "instruction", e.target.value)
                      }
                      className={`w-full p-2.5 rounded-[0.48em] border border-[var(--chef-border)] bg-[var(--chef-bg)] text-[13px] text-[var(--chef-ink)] placeholder:text-[var(--chef-ink-muted)] focus:border-[var(--chef-ink)] resize-y leading-relaxed ${FOCUS_RING}`}
                    />

                    <div className="flex items-center gap-2 px-3 py-2 rounded-[0.48em] bg-[var(--chef-accent-glow)] border border-[var(--chef-border-subtle)]">
                      <Lightbulb
                        size={14}
                        aria-hidden="true"
                        className="text-[var(--chef-accent-text)] shrink-0"
                      />
                      <input
                        type="text"
                        aria-label={`Step ${idx + 1} chef's note`}
                        placeholder="Chef's Note / Pro Tip (optional)"
                        value={step.chefTip || ""}
                        onChange={(e) =>
                          updateStep(idx, "chefTip", e.target.value)
                        }
                        className="w-full bg-transparent text-xs text-[var(--chef-ink)] placeholder:text-[var(--chef-ink-muted)] focus:outline-none"
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 7. AI EXTRACT FROM LINK OR TEXT */}
          {section === "import" && (
            <div className="space-y-4">
              <div className="rounded-[0.75em] border border-[var(--chef-border-subtle)] bg-[var(--chef-surface)] p-4 flex items-start gap-3">
                <div
                  aria-hidden="true"
                  className="w-8 h-8 rounded-[0.48em] border border-[var(--chef-border-subtle)] bg-[var(--chef-accent-glow)] text-[var(--chef-accent-text)] flex items-center justify-center shrink-0"
                >
                  <Sparkles size={15} />
                </div>
                <div className="space-y-1">
                  <h3 className="text-[13.5px] font-semibold text-[var(--chef-ink)]">
                    Smart Recipe Extractor
                  </h3>
                  <p className="text-xs text-[var(--chef-ink-muted)] leading-relaxed">
                    Extract ingredients, steps, timings, and metadata from a
                    YouTube/Instagram link or pasted recipe text and apply them
                    to this dish.
                  </p>
                </div>
              </div>

              <div
                role="tablist"
                aria-label="Import source"
                onKeyDown={handleImportTabKeyDown}
                className="grid grid-cols-2 rounded-[0.48em] overflow-hidden border border-[var(--chef-border)] bg-[var(--chef-surface)] divide-x divide-[var(--chef-border-subtle)]"
              >
                <button
                  ref={urlTabRef}
                  id={urlTabId}
                  type="button"
                  role="tab"
                  aria-selected={importMode === "url"}
                  aria-controls={urlPanelId}
                  onClick={() => setImportMode("url")}
                  className={`h-11 sm:h-10 px-3 text-[13px] font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer ${FOCUS_RING} ${
                    importMode === "url"
                      ? "bg-[var(--chef-ink)] text-[var(--chef-bg)]"
                      : "text-[var(--chef-ink-muted)] hover:bg-[var(--chef-surface-warm)] hover:text-[var(--chef-ink)]"
                  }`}
                >
                  <Link2 size={14} aria-hidden="true" />
                  <span>YouTube / Reel Link</span>
                </button>

                <button
                  ref={textTabRef}
                  id={textTabId}
                  type="button"
                  role="tab"
                  aria-selected={importMode === "text"}
                  aria-controls={textPanelId}
                  onClick={() => setImportMode("text")}
                  className={`h-11 sm:h-10 px-3 text-[13px] font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer ${FOCUS_RING} ${
                    importMode === "text"
                      ? "bg-[var(--chef-ink)] text-[var(--chef-bg)]"
                      : "text-[var(--chef-ink-muted)] hover:bg-[var(--chef-surface-warm)] hover:text-[var(--chef-ink)]"
                  }`}
                >
                  <ClipboardPaste size={14} aria-hidden="true" />
                  <span>Paste Recipe Text</span>
                </button>
              </div>

              {importMode === "url" && (
                <form
                  id={urlPanelId}
                  role="tabpanel"
                  aria-labelledby={urlTabId}
                  onSubmit={handleExtractUrl}
                  className="rounded-[0.75em] border border-[var(--chef-border-subtle)] bg-[var(--chef-surface)] p-4 sm:p-5 space-y-4"
                >
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between">
                      <label
                        htmlFor={importUrlInputId}
                        className="text-xs font-semibold text-[var(--chef-ink)] flex items-center gap-1.5"
                      >
                        <Link2
                          size={13}
                          aria-hidden="true"
                          className="text-[var(--chef-accent-text)]"
                        />
                        <span>Video / Reel URL</span>
                      </label>
                      <span
                        aria-hidden="true"
                        className="flex items-center gap-2 text-[var(--chef-ink-muted)]"
                      >
                        <Youtube size={14} />
                        <Instagram size={13} />
                      </span>
                    </div>
                    <input
                      id={importUrlInputId}
                      type="url"
                      disabled={isAiParsing}
                      value={linkInput}
                      onChange={(e) => setLinkInput(e.target.value)}
                      placeholder="https://www.youtube.com/watch?v=... or https://instagram.com/reel/..."
                      className={`w-full h-11 sm:h-10 px-3 rounded-[0.48em] border border-[var(--chef-border)] bg-[var(--chef-bg)] text-[13px] text-[var(--chef-ink)] placeholder:text-[var(--chef-ink-muted)] focus:border-[var(--chef-ink)] ${FOCUS_RING}`}
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={isAiParsing || !linkInput.trim()}
                    className={`w-full h-11 sm:h-10 px-4 rounded-[0.48em] bg-[var(--chef-ink)] hover:bg-[var(--chef-accent-hover)] disabled:opacity-45 text-[var(--chef-bg)] font-semibold text-[13px] flex items-center justify-center gap-2 transition-colors cursor-pointer ${FOCUS_RING}`}
                  >
                    {isAiParsing ? (
                      <>
                        <Loader2
                          size={14}
                          className="animate-spin"
                          aria-hidden="true"
                        />
                        <span>Extracting Video Transcript…</span>
                      </>
                    ) : (
                      <>
                        <Wand2 size={14} aria-hidden="true" />
                        <span>Extract from Link</span>
                        <ArrowRight size={13} aria-hidden="true" />
                      </>
                    )}
                  </button>
                </form>
              )}

              {importMode === "text" && (
                <div
                  id={textPanelId}
                  role="tabpanel"
                  aria-labelledby={textTabId}
                  className="rounded-[0.75em] border border-[var(--chef-border-subtle)] bg-[var(--chef-surface)] p-4 sm:p-5 space-y-4"
                >
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between">
                      <label
                        htmlFor={importTextInputId}
                        className="text-xs font-semibold text-[var(--chef-ink)] flex items-center gap-1.5"
                      >
                        <ClipboardPaste
                          size={13}
                          aria-hidden="true"
                          className="text-[var(--chef-accent-text)]"
                        />
                        <span>Raw Recipe Text / Notes</span>
                      </label>
                      {rawText && (
                        <button
                          type="button"
                          onClick={() => setRawText("")}
                          className={`min-h-8 px-2 text-xs font-semibold text-[var(--chef-accent-text)] hover:underline cursor-pointer rounded-[0.35em] ${FOCUS_RING}`}
                        >
                          Clear
                        </button>
                      )}
                    </div>
                    <textarea
                      id={importTextInputId}
                      rows={6}
                      disabled={isAiParsing}
                      value={rawText}
                      onChange={(e) => setRawText(e.target.value)}
                      placeholder="Paste recipe notes, ingredients, and instructions here..."
                      className={`w-full p-3 rounded-[0.48em] border border-[var(--chef-border)] bg-[var(--chef-bg)] text-[13px] text-[var(--chef-ink)] placeholder:text-[var(--chef-ink-muted)] focus:border-[var(--chef-ink)] resize-none leading-relaxed ${FOCUS_RING}`}
                    />
                  </div>

                  <button
                    type="button"
                    disabled={isAiParsing || !rawText.trim()}
                    onClick={handleExtractText}
                    className={`w-full h-11 sm:h-10 px-4 rounded-[0.48em] bg-[var(--chef-ink)] hover:bg-[var(--chef-accent-hover)] disabled:opacity-45 text-[var(--chef-bg)] font-semibold text-[13px] flex items-center justify-center gap-2 transition-colors cursor-pointer ${FOCUS_RING}`}
                  >
                    {isAiParsing ? (
                      <>
                        <Loader2
                          size={14}
                          className="animate-spin"
                          aria-hidden="true"
                        />
                        <span>Reading recipe &amp; extracting steps…</span>
                      </>
                    ) : (
                      <>
                        <Wand2 size={14} aria-hidden="true" />
                        <span>Extract from Text</span>
                        <ArrowRight size={13} aria-hidden="true" />
                      </>
                    )}
                  </button>
                </div>
              )}

              {extractedPreview && (
                <div className="rounded-[0.75em] border border-emerald-700/30 bg-emerald-500/8 p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-emerald-800 flex items-center gap-1.5">
                      <RefreshCw size={13} aria-hidden="true" />
                      <span>Ready to Apply Extracted Data</span>
                    </span>
                    <span className="text-[11px] font-medium text-[var(--chef-ink-muted)] tabular-nums">
                      {extractedPreview.ingredients?.length || 0} items ·{" "}
                      {extractedPreview.instructions?.length || 0} steps
                    </span>
                  </div>

                  {extractedPreview.title && (
                    <div className="text-[13px] font-semibold text-[var(--chef-ink)]">
                      Detected Title: {extractedPreview.title}
                    </div>
                  )}

                  <div className="space-y-1.5 pt-1">
                    {[
                      {
                        key: "overwriteDetails",
                        label: "Update Title, Description, Cuisine & Timings",
                      },
                      {
                        key: "overwriteIngredients",
                        label: `Replace Ingredients (${
                          extractedPreview.ingredients?.length || 0
                        } items)`,
                      },
                      {
                        key: "overwriteSteps",
                        label: `Replace Preparation Steps (${
                          extractedPreview.instructions?.length || 0
                        } steps)`,
                      },
                    ].map(({ key, label }) => {
                      const checked = extractApplyOptions[key];
                      return (
                        <button
                          key={key}
                          type="button"
                          aria-pressed={checked}
                          onClick={() =>
                            setExtractApplyOptions((prev) => ({
                              ...prev,
                              [key]: !prev[key],
                            }))
                          }
                          className={`w-full flex items-center justify-between min-h-11 sm:min-h-9 px-3 py-2 rounded-[0.48em] border border-[var(--chef-border-subtle)] bg-[var(--chef-surface)] hover:bg-[var(--chef-surface-warm)] text-left text-xs font-medium text-[var(--chef-ink)] cursor-pointer ${FOCUS_RING}`}
                        >
                          <span>{label}</span>
                          <div
                            aria-hidden="true"
                            className={`w-4 h-4 rounded-[0.28em] flex items-center justify-center border shrink-0 ${
                              checked
                                ? "bg-emerald-700 border-emerald-700 text-white"
                                : "border-[var(--chef-border)]"
                            }`}
                          >
                            {checked && <Check size={11} strokeWidth={3} />}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Drawer Footer */}
        <footer className="px-5 sm:px-6 py-3.5 border-t border-[var(--chef-border-subtle)] bg-[var(--chef-surface)] flex items-center justify-between gap-3 shrink-0">
          <button
            type="button"
            disabled={saving || isAiParsing}
            onClick={handleClose}
            className={`h-11 sm:h-10 px-4 rounded-[0.48em] border border-[var(--chef-border)] bg-[var(--chef-surface)] hover:bg-[var(--chef-surface-warm)] text-[var(--chef-ink-muted)] hover:text-[var(--chef-ink)] text-[13px] font-semibold transition-colors cursor-pointer disabled:opacity-40 ${FOCUS_RING}`}
          >
            Cancel
          </button>

          <button
            type="button"
            disabled={
              saving ||
              isAiParsing ||
              (section === "import" && !extractedPreview)
            }
            onClick={handleSave}
            className={`h-11 sm:h-10 px-5 rounded-[0.48em] bg-[var(--chef-ink)] hover:bg-[var(--chef-accent-hover)] text-[var(--chef-bg)] font-semibold text-[13px] transition-colors cursor-pointer disabled:opacity-40 flex items-center gap-1.5 ${FOCUS_RING}`}
          >
            {saving ? (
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
                <Check size={14} strokeWidth={2.5} aria-hidden="true" />
                <span>
                  {section === "import"
                    ? "Apply Extracted Data"
                    : "Save Changes"}
                </span>
              </>
            )}
          </button>
        </footer>
      </div>
    </div>
  );
};

export default RecipeEditDrawer;
