import React, { useState, useEffect, useMemo, useId, useCallback, useRef } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import {
  ChefHat,
  Loader2,
  Clock,
  Minus,
  Plus,
  Flame,
  Utensils,
  Sparkles,
  Leaf,
  Droplets,
  Package,
  Lightbulb,
  Scale,
  ListOrdered,
  Wheat,
  Milk,
  Pencil,
  Video,
  AlertCircle,
  RotateCcw,
} from "lucide-react";
import RecipeCommandBar from "../components/RecipeDetails/RecipeCommandBar";
import RecipeTitleHero from "../components/RecipeDetails/RecipeTitleHero";
import RecipeEditDrawer from "../components/RecipeDetails/RecipeEditDrawer";
import { useApi } from "../../../shared/hooks/useApi";
import { toast } from "sonner";
import "../styles/theme.css";
import "../styles/font.css";

const FOCUS_RING =
  "focus-visible:outline-2 focus-visible:outline-[var(--chef-ink)] focus-visible:outline-offset-2";

const GENERIC_INGREDIENT_WORDS = new Set([
  "fresh",
  "green",
  "whole",
  "ground",
  "dried",
  "chopped",
  "sliced",
  "finely",
  "large",
  "small",
  "medium",
  "powder",
  "paste",
  "leaves",
  "seeds",
  "water",
]);

const escapeRegExp = (str) => str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const INGREDIENT_CATEGORIES = [
  {
    id: "VEGGIES_HERBS",
    title: "Veggies, Herbs & Aromatics",
    Icon: Leaf,
    iconColor: "text-emerald-700",
    dotColor: "bg-emerald-700",
    headerBg: "bg-emerald-500/10 border-emerald-700/20 text-emerald-900",
    qtyBadge: "bg-emerald-500/12 text-emerald-900 border-emerald-700/25",
  },
  {
    id: "MAIN_BASE",
    title: "Grains, Pulses, Paneer & Base",
    Icon: Wheat,
    iconColor: "text-[var(--chef-accent-text)]",
    dotColor: "bg-[var(--chef-accent-text)]",
    headerBg:
      "bg-[var(--chef-accent-glow)] border-[var(--chef-border-subtle)] text-[var(--chef-ink)]",
    qtyBadge:
      "bg-[var(--chef-accent-glow)] text-[var(--chef-accent-text)] border-[var(--chef-border-subtle)]",
  },
  {
    id: "FATS_DAIRY",
    title: "Oils, Ghee, Butter & Dairy",
    Icon: Milk,
    iconColor: "text-sky-800",
    dotColor: "bg-sky-700",
    headerBg: "bg-sky-500/10 border-sky-700/20 text-sky-900",
    qtyBadge: "bg-sky-500/12 text-sky-900 border-sky-700/25",
  },
  {
    id: "SPICES_MASALAS",
    title: "Spices, Masalas & Tempering",
    Icon: Flame,
    iconColor: "text-[#9A3412]",
    dotColor: "bg-[#9A3412]",
    headerBg: "bg-[#FDF2EC] border-[#9A3412]/20 text-[#7C2D12]",
    qtyBadge: "bg-[#FDF2EC] text-[#9A3412] border-[#9A3412]/25",
  },
  {
    id: "SAUCES_LIQUIDS",
    title: "Sauces, Pastes & Liquids",
    Icon: Droplets,
    iconColor: "text-rose-800",
    dotColor: "bg-rose-700",
    headerBg: "bg-rose-500/10 border-rose-700/20 text-rose-900",
    qtyBadge: "bg-rose-500/12 text-rose-900 border-rose-700/25",
  },
  {
    id: "PANTRY_STAPLES",
    title: "Seasoning & Pantry Essentials",
    Icon: Package,
    iconColor: "text-[var(--chef-ink-muted)]",
    dotColor: "bg-[var(--chef-ink-muted)]",
    headerBg:
      "bg-[var(--chef-surface-warm)] border-[var(--chef-border-subtle)] text-[var(--chef-ink)]",
    qtyBadge:
      "bg-[var(--chef-surface-warm)] text-[var(--chef-ink)] border-[var(--chef-border-subtle)]",
  },
];

const classifyIngredientCategory = (ing) => {
  const name = (ing.name || "").toLowerCase();
  const notes = (ing.notes || "").toLowerCase();

  if (
    /\b(oil|ghee|butter|makhan|cream|malai|milk|doodh|curd|dahi|yogurt|yoghurt|cheese|cheddar|mozzarella|buttermilk|chaas|condensed milk)\b/.test(
      name
    )
  ) {
    return "FATS_DAIRY";
  }

  if (
    /\b(sauce|soy|soya|vinegar|ketchup|schezwan|paste|puree|stock|broth|water|pani|syrup|honey|mayo|mayonnaise|tamarind|imli|coconut milk)\b/.test(
      name
    )
  ) {
    return "SAUCES_LIQUIDS";
  }

  if (
    /\b(masala|powder|turmeric|haldi|cumin|jeera|mustard|rai|coriander powder|dhaniya powder|chilli powder|mirch powder|kashmiri|garam|hing|asafoetida|kasuri|fenugreek|pepper|kali mirch|cardamom|elaichi|clove|laung|cinnamon|dalchini|bay leaf|tej patta|star anise|nutmeg|jaiphal|mace|javitri|saffron|kesar|sesame|til|poppy|khus|ajwain|carom|fennel|saunf|amchur|mango powder|chaat|tandoori|oregano|chilli flakes|paprika|sumac|thyme|rosemary|dry red|whole red|curry leaves|kadi patta)\b/.test(
      name
    )
  ) {
    return "SPICES_MASALAS";
  }

  if (
    /\b(onion|pyaz|garlic|lehsun|lasun|ginger|adrak|tomato|tameta|chilli|chillies|mirch|coriander|dhaniya|cilantro|mint|pudina|capsicum|bell pepper|shimla|cabbage|gobhi|gobi|cauliflower|carrot|gajar|beans|peas|matar|spinach|palak|methi|brinjal|baingan|eggplant|okra|bhindi|gourd|lauki|dudhi|karela|tinda|parwal|mushroom|corn|baby corn|broccoli|zucchini|lettuce|celery|leek|scallion|spring onion|lemon|lime|nimbu|avocado|cucumber|kakdi|beetroot|radish|mooli|birista)\b/.test(
      name
    ) ||
    /\b(chopped|finely|sliced|diced|minced|julienne|grated|slit|cubed|shredded|florets)\b/.test(
      notes
    )
  ) {
    return "VEGGIES_HERBS";
  }

  if (
    /\b(rice|chawal|basmati|dal|daal|lentil|toor|arhar|moong|masoor|chana|urad|rajma|chickpea|chole|kabuli|lobia|paneer|cottage cheese|tofu|soya chunks|potato|aloo|batata|sweet potato|shakarkandi|raw banana|kela|besan|gram flour|flour|atta|maida|cornflour|cornstarch|semolina|rava|sooji|poha|aval|oats|quinoa|noodle|hakka|pasta|macaroni|spaghetti|vermicelli|seviyan|bread|pav|bun|roti|paratha|sev|boondi|papad|cashew|kaju|almond|badam|peanut|singdana|raisin|kishmish|walnut|akhrot|pistachio|pista)\b/.test(
      name
    )
  ) {
    return "MAIN_BASE";
  }

  return "PANTRY_STAPLES";
};

const getIngredientMeta = (ing) => {
  const catId = classifyIngredientCategory(ing);
  const found =
    INGREDIENT_CATEGORIES.find((c) => c.id === catId) ||
    INGREDIENT_CATEGORIES[INGREDIENT_CATEGORIES.length - 1];
  return {
    Icon: found.Icon,
    iconColor: found.iconColor,
    qtyBadge: found.qtyBadge,
    categoryId: found.id,
  };
};

const getStepClassification = (text = "") => {
  const t = text.toLowerCase();
  if (
    t.includes("fry") ||
    t.includes("sauté") ||
    t.includes("roast") ||
    t.includes("heat") ||
    t.includes("boil") ||
    t.includes("sear") ||
    t.includes("temper") ||
    t.includes("wok")
  ) {
    return {
      Icon: Flame,
      label: "Heat & Sear",
      badgeClass: "bg-[#FDF2EC] text-[#9A3412] border-[#9A3412]/25",
    };
  }
  if (
    t.includes("simmer") ||
    t.includes("wait") ||
    t.includes("rest") ||
    t.includes("marinate") ||
    t.includes("soak") ||
    t.includes("steam") ||
    t.includes("bake")
  ) {
    return {
      Icon: Clock,
      label: "Simmer & Rest",
      badgeClass:
        "bg-[var(--chef-accent-glow)] text-[var(--chef-accent-text)] border-[var(--chef-border-subtle)]",
    };
  }
  if (
    t.includes("garnish") ||
    t.includes("serve") ||
    t.includes("plate") ||
    t.includes("top with") ||
    t.includes("finish")
  ) {
    return {
      Icon: Sparkles,
      label: "Finish & Plate",
      badgeClass: "bg-emerald-500/12 text-emerald-900 border-emerald-700/25",
    };
  }
  return {
    Icon: Utensils,
    label: "Prep & Combine",
    badgeClass: "bg-sky-500/12 text-sky-900 border-sky-700/25",
  };
};

const formatStaticDuration = (secs) => {
  if (!secs || secs <= 0) return null;
  const m = Math.floor(secs / 60);
  const s = secs % 60;
  if (m > 0 && s > 0) return `${m}m ${s}s`;
  if (m > 0) return `${m} ${m === 1 ? "min" : "mins"}`;
  return `${s}s`;
};

const RecipeDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { request } = useApi();

  const [recipe, setRecipe] = useState(null);
  const [loading, setLoading] = useState(true);
  const [fetchError, setFetchError] = useState(null);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [activeEditSection, setActiveEditSection] = useState(null);
  const [servings, setServings] = useState(4);
  const [mobileSection, setMobileSection] = useState("ingredients");
  const [copiedLink, setCopiedLink] = useState(false);
  const [isDesktop, setIsDesktop] = useState(() =>
    typeof window !== "undefined" ? window.innerWidth >= 1024 : true
  );

  const ingTabId = useId();
  const stepsTabId = useId();
  const ingPanelId = useId();
  const stepsPanelId = useId();
  const ingTabRef = useRef(null);
  const stepsTabRef = useRef(null);

  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1024px)");
    const onChange = (e) => setIsDesktop(e.matches);
    setIsDesktop(mq.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  const openEditDrawer = (section) => {
    setActiveEditSection(section);
    setIsDrawerOpen(true);
  };

  const closeEditDrawer = () => {
    setIsDrawerOpen(false);
  };

  const fetchRecipe = useCallback(async () => {
    if (!id) return;
    setLoading(true);
    setFetchError(null);
    try {
      const response = await request(`/recipes/${id}`, "GET");
      if (response && (response.success || response.data)) {
        const data = response.data || response;
        setRecipe(data);
        setServings(data.baseServings > 0 ? data.baseServings : 4);
      } else {
        setRecipe(null);
      }
    } catch (err) {
      const message = err?.message || "Failed to load recipe details";
      setFetchError(message);
      toast.error(message);
    } finally {
      setLoading(false);
    }
  }, [id, request]);

  useEffect(() => {
    fetchRecipe();
  }, [fetchRecipe]);

  const handleCopyLink = async () => {
    const url = window.location.href;
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(url);
      } else {
        const textarea = document.createElement("textarea");
        textarea.value = url;
        textarea.setAttribute("readonly", "");
        textarea.style.position = "absolute";
        textarea.style.left = "-9999px";
        document.body.appendChild(textarea);
        textarea.select();
        document.execCommand("copy");
        document.body.removeChild(textarea);
      }
      setCopiedLink(true);
      toast.success("Link copied to clipboard!");
      setTimeout(() => setCopiedLink(false), 2000);
    } catch {
      toast.error("Could not copy link");
    }
  };

  const handleRecipeUpdated = (updatedRecipe) => {
    setRecipe(updatedRecipe);
    if (updatedRecipe.baseServings > 0) {
      setServings(updatedRecipe.baseServings);
    }
  };

  const effectiveBaseServings =
    recipe?.baseServings > 0 ? recipe.baseServings : 4;

  const scaleRatio = useMemo(() => {
    return servings / effectiveBaseServings;
  }, [servings, effectiveBaseServings]);

  const groupedIngredients = useMemo(() => {
    const rawList = recipe?.ingredients || [];
    const buckets = {};

    INGREDIENT_CATEGORIES.forEach((cat) => {
      buckets[cat.id] = [];
    });

    rawList.forEach((ing, idx) => {
      const catId = classifyIngredientCategory(ing);
      buckets[catId].push({ ...ing, originalIdx: idx });
    });

    return INGREDIENT_CATEGORIES.map((cat) => ({
      ...cat,
      items: buckets[cat.id] || [],
    })).filter((group) => group.items.length > 0);
  }, [recipe?.ingredients]);

  const getStepIngredients = (instructionText = "") => {
    if (!recipe?.ingredients || !instructionText) return [];

    return recipe.ingredients.filter((ing) => {
      if (!ing.name) return false;
      const nameClean = ing.name.trim();
      if (!nameClean) return false;

      const fullPattern = new RegExp(`\\b${escapeRegExp(nameClean)}\\b`, "i");
      if (fullPattern.test(instructionText)) return true;

      const specificWords = nameClean
        .split(/\s+/)
        .filter(
          (w) => w.length > 3 && !GENERIC_INGREDIENT_WORDS.has(w.toLowerCase())
        );
      return specificWords.some((w) =>
        new RegExp(`\\b${escapeRegExp(w)}\\b`, "i").test(instructionText)
      );
    });
  };

  const handleMobileTabKeyDown = (e) => {
    if (
      e.key === "ArrowLeft" ||
      e.key === "ArrowRight" ||
      e.key === "Home" ||
      e.key === "End"
    ) {
      e.preventDefault();
      let next = mobileSection;
      if (e.key === "Home") next = "ingredients";
      else if (e.key === "End") next = "steps";
      else next = mobileSection === "ingredients" ? "steps" : "ingredients";
      setMobileSection(next);
      requestAnimationFrame(() => {
        (next === "ingredients"
          ? ingTabRef.current
          : stepsTabRef.current
        )?.focus();
      });
    }
  };

  if (loading) {
    return (
      <div
        style={{ fontFamily: '"Familjen Grotesk", system-ui, sans-serif' }}
        className="min-h-screen w-full bg-[var(--chef-bg)] text-[var(--chef-ink)] flex flex-col"
      >
        <div className="flex-1 flex flex-col items-center justify-center gap-3">
          <Loader2
            size={30}
            aria-hidden="true"
            className="animate-spin text-[var(--chef-accent-text)]"
          />
          <p className="text-sm font-semibold text-[var(--chef-accent-text)]">
            Loading recipe…
          </p>
        </div>
      </div>
    );
  }

  if (fetchError) {
    return (
      <div
        style={{ fontFamily: '"Familjen Grotesk", system-ui, sans-serif' }}
        className="min-h-screen w-full bg-[var(--chef-bg)] text-[var(--chef-ink)] flex flex-col"
      >
        <div className="max-w-md mx-auto px-4 py-28 text-center space-y-4">
          <div className="w-12 h-12 rounded-[0.48em] bg-[#FDF2EC] text-[#9A3412] flex items-center justify-center mx-auto">
            <AlertCircle size={24} aria-hidden="true" />
          </div>
          <h2
            style={{
              fontFamily: '"Bricolage Grotesque", system-ui, sans-serif',
              fontWeight: 575,
            }}
            className="text-2xl text-[var(--chef-ink)]"
          >
            Could Not Load Recipe
          </h2>
          <p className="text-sm text-[var(--chef-ink-muted)]">{fetchError}</p>
          <div className="flex items-center justify-center gap-2.5 pt-1">
            <button
              type="button"
              onClick={fetchRecipe}
              className={`h-10 px-4 rounded-[0.48em] bg-[var(--chef-ink)] hover:bg-[var(--chef-accent-hover)] text-[var(--chef-bg)] font-semibold text-sm inline-flex items-center gap-2 cursor-pointer ${FOCUS_RING}`}
            >
              <RotateCcw size={14} aria-hidden="true" />
              <span>Retry</span>
            </button>
            <button
              type="button"
              onClick={() => navigate("/sous-chef/recipes")}
              className={`h-10 px-4 rounded-[0.48em] border border-[var(--chef-border)] bg-[var(--chef-surface)] hover:bg-[var(--chef-surface-warm)] text-[var(--chef-ink)] font-semibold text-sm cursor-pointer ${FOCUS_RING}`}
            >
              All Recipes
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (!recipe) {
    return (
      <div
        style={{ fontFamily: '"Familjen Grotesk", system-ui, sans-serif' }}
        className="min-h-screen w-full bg-[var(--chef-bg)] text-[var(--chef-ink)] flex flex-col"
      >
        <div className="max-w-md mx-auto px-4 py-28 text-center space-y-4">
          <ChefHat
            size={40}
            aria-hidden="true"
            className="mx-auto text-[var(--chef-ink-muted)]"
          />
          <h2
            style={{
              fontFamily: '"Bricolage Grotesque", system-ui, sans-serif',
              fontWeight: 575,
            }}
            className="text-2xl text-[var(--chef-ink)]"
          >
            Recipe Not Found
          </h2>
          <button
            type="button"
            onClick={() => navigate("/sous-chef/recipes")}
            className={`h-10 px-4 rounded-[0.48em] bg-[var(--chef-ink)] hover:bg-[var(--chef-accent-hover)] text-[var(--chef-bg)] font-semibold text-sm cursor-pointer ${FOCUS_RING}`}
          >
            Back to All Recipes
          </button>
        </div>
      </div>
    );
  }

  const formatScaledQty = (qty) => {
    if (!qty || qty <= 0) return "";
    return Number((qty * scaleRatio).toFixed(2));
  };

  const allIngredients = recipe.ingredients || [];
  const totalSteps = recipe.instructions?.length || 0;
  const cookModeUrl = `/sous-chef/recipes/cook-mode?recipeId=${recipe._id}&servings=${servings}`;

  const renderVideoBlock = () => {
    if (recipe.video?.embedUrl) {
      return (
        <div className="p-2 rounded-[0.75em] border border-[var(--chef-border-subtle)] bg-[var(--chef-surface)] shadow-[0_8px_24px_rgba(18,14,12,0.04)] space-y-2 shrink-0">
          <div className="w-full aspect-video rounded-[0.48em] overflow-hidden bg-black border border-[var(--chef-border-subtle)]">
            <iframe
              src={recipe.video.embedUrl}
              title={recipe.title}
              className="w-full h-full border-none"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            />
          </div>
          <div className="flex justify-end px-1">
            <button
              type="button"
              onClick={() => openEditDrawer("video")}
              className={`inline-flex items-center gap-1.5 min-h-11 sm:min-h-8 px-2.5 rounded-[0.38em] text-xs font-semibold text-[var(--chef-ink-muted)] hover:text-[var(--chef-accent-text)] hover:bg-[var(--chef-surface-warm)] transition-colors cursor-pointer ${FOCUS_RING}`}
            >
              <Pencil size={11} aria-hidden="true" />
              <span>Change Video Link</span>
            </button>
          </div>
        </div>
      );
    }

    return (
      <button
        type="button"
        onClick={() => openEditDrawer("video")}
        className={`w-full h-11 sm:h-10 px-3 rounded-[0.48em] border border-dashed border-[var(--chef-border)] bg-[var(--chef-surface)]/70 hover:bg-[var(--chef-surface-warm)] text-xs font-semibold text-[var(--chef-ink-muted)] hover:text-[var(--chef-accent-text)] flex items-center justify-center gap-2 transition-colors cursor-pointer shrink-0 ${FOCUS_RING}`}
      >
        <Video size={14} aria-hidden="true" />
        <span>Add Video Link</span>
      </button>
    );
  };

  return (
    <div
      style={{ fontFamily: '"Familjen Grotesk", system-ui, sans-serif' }}
      className="min-h-screen w-full bg-[var(--chef-bg)] text-[var(--chef-ink)] pb-[calc(5.5rem+env(safe-area-inset-bottom))] lg:pb-24 overflow-x-hidden"
    >
      <main className="w-full max-w-[120rem] mx-auto px-3.5 sm:px-8 lg:px-12 2xl:px-16 py-4 sm:py-6 space-y-5 sm:space-y-6">
        {/* 1. Top Command Bar */}
        <RecipeCommandBar
          onBack={() => navigate("/sous-chef/recipes")}
          onShare={handleCopyLink}
          copied={copiedLink}
          onOpenImport={() => openEditDrawer("import")}
          cookModeUrl={cookModeUrl}
        />

        {/* 2. Title Hero */}
        <RecipeTitleHero
          recipe={recipe}
          onEditSection={(sec) => openEditDrawer(sec)}
        />

        {/* 3. Mobile Persistent Video Player */}
        <div className="lg:hidden">{renderVideoBlock()}</div>

        {/* 4. Editorial Recipe Body */}
        <section>
          {/* Mobile Section Tabs */}
          <div className="sticky top-[60px] z-30 lg:hidden bg-[var(--chef-bg)]/95 backdrop-blur-md border-b border-[var(--chef-border-subtle)] mb-4 -mx-3.5 px-3.5">
            <div
              role="tablist"
              aria-label="Recipe sections"
              onKeyDown={handleMobileTabKeyDown}
              className="grid grid-cols-2"
            >
              {[
                {
                  id: "ingredients",
                  ref: ingTabRef,
                  tabId: ingTabId,
                  panelId: ingPanelId,
                  label: "Ingredients",
                  count: allIngredients.length,
                },
                {
                  id: "steps",
                  ref: stepsTabRef,
                  tabId: stepsTabId,
                  panelId: stepsPanelId,
                  label: "Method",
                  count: totalSteps,
                },
              ].map((tab) => {
                const isActive = mobileSection === tab.id;
                return (
                  <button
                    key={tab.id}
                    ref={tab.ref}
                    id={tab.tabId}
                    type="button"
                    role="tab"
                    tabIndex={isActive ? 0 : -1}
                    aria-selected={isActive}
                    aria-controls={tab.panelId}
                    onClick={() => setMobileSection(tab.id)}
                    className={`relative min-h-11 py-3 flex items-center justify-center gap-1.5 text-xs font-semibold transition-colors cursor-pointer ${FOCUS_RING} ${
                      isActive
                        ? "text-[var(--chef-ink)]"
                        : "text-[var(--chef-ink-muted)] hover:text-[var(--chef-ink)]"
                    }`}
                  >
                    <span>{tab.label}</span>
                    <span
                      className={`text-xs font-semibold tabular-nums ${
                        isActive
                          ? "text-[var(--chef-accent-text)]"
                          : "text-[var(--chef-ink-muted)]"
                      }`}
                    >
                      ({tab.count})
                    </span>

                    <span
                      aria-hidden="true"
                      className={`absolute inset-x-4 bottom-0 h-[2.5px] rounded-t-full transition-all duration-200 ${
                        isActive
                          ? "bg-[var(--chef-ink)] opacity-100 scale-x-100"
                          : "bg-transparent opacity-0 scale-x-50"
                      }`}
                    />
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
            {/* LEFT RAIL: Video + Scaled Ingredients */}
            <aside
              id={!isDesktop ? ingPanelId : undefined}
              role={!isDesktop ? "tabpanel" : undefined}
              aria-labelledby={!isDesktop ? ingTabId : undefined}
              className={`lg:col-span-4 space-y-5 lg:pr-8 lg:border-r border-[var(--chef-border-subtle)] lg:sticky lg:top-20 ${
                mobileSection === "steps" ? "hidden lg:block" : "block"
              }`}
            >
              <div className="hidden lg:block">{renderVideoBlock()}</div>

              <div className="rounded-[0.75em] border border-[var(--chef-border-subtle)] bg-[var(--chef-surface)] p-4 sm:p-5 space-y-4 shadow-[0_8px_24px_rgba(18,14,12,0.04)]">
                {/* Header Row */}
                <div className="pb-3 border-b border-[var(--chef-border-subtle)] flex items-center justify-between gap-2">
                  <div className="hidden lg:flex items-center gap-2">
                    <Scale
                      size={16}
                      aria-hidden="true"
                      className="text-[var(--chef-accent-text)] shrink-0"
                    />
                    <h2
                      style={{
                        fontFamily:
                          '"Bricolage Grotesque", system-ui, sans-serif',
                        fontWeight: 575,
                        letterSpacing: "-0.02em",
                      }}
                      className="text-xl text-[var(--chef-ink)] leading-none"
                    >
                      Ingredients
                    </h2>
                    <span className="text-xs font-semibold text-[var(--chef-ink-muted)] tabular-nums">
                      ({allIngredients.length})
                    </span>
                  </div>

                  <span className="lg:hidden text-xs font-semibold text-[var(--chef-ink-muted)]">
                    Portion Yield
                  </span>

                  {/* Scaler & Edit Controls */}
                  <div className="flex items-center gap-2">
                    <div className="inline-flex items-center rounded-[0.48em] overflow-hidden border border-[var(--chef-border)] bg-[var(--chef-bg)] text-xs">
                      <button
                        type="button"
                        onClick={() => setServings((s) => Math.max(1, s - 1))}
                        aria-label="Decrease servings"
                        title="Decrease Servings"
                        className={`h-11 w-11 lg:h-8 lg:w-7 flex items-center justify-center text-[var(--chef-ink)] hover:bg-[var(--chef-ink)] hover:text-[var(--chef-bg)] transition-colors cursor-pointer ${FOCUS_RING}`}
                      >
                        <Minus size={12} strokeWidth={2.5} aria-hidden="true" />
                      </button>
                      <span className="px-2.5 lg:px-2 font-semibold text-[var(--chef-accent-text)] tabular-nums border-x border-[var(--chef-border-subtle)]">
                        {servings}p
                      </span>
                      <button
                        type="button"
                        onClick={() => setServings((s) => s + 1)}
                        aria-label="Increase servings"
                        title="Increase Servings"
                        className={`h-11 w-11 lg:h-8 lg:w-7 flex items-center justify-center text-[var(--chef-ink)] hover:bg-[var(--chef-ink)] hover:text-[var(--chef-bg)] transition-colors cursor-pointer ${FOCUS_RING}`}
                      >
                        <Plus size={12} strokeWidth={2.5} aria-hidden="true" />
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => openEditDrawer("ingredients")}
                      className={`inline-flex items-center gap-1.5 h-11 lg:h-8 px-3 lg:px-2.5 rounded-[0.48em] border border-[var(--chef-border)] bg-[var(--chef-surface-warm)] hover:bg-[var(--chef-surface-warm-hover)] text-xs font-semibold text-[var(--chef-ink)] transition-colors cursor-pointer ${FOCUS_RING}`}
                    >
                      <Pencil size={11} aria-hidden="true" />
                      <span>Edit</span>
                    </button>
                  </div>
                </div>

                {/* Scale Indicator */}
                {scaleRatio !== 1 && (
                  <div className="flex items-center justify-between text-xs py-0.5">
                    <span className="px-2 py-0.5 rounded-[0.42em] bg-[var(--chef-accent-glow)] text-[var(--chef-accent-text)] border border-[var(--chef-border-subtle)] font-semibold text-[11px]">
                      Scaled {scaleRatio.toFixed(1)}×
                    </span>
                    <button
                      type="button"
                      onClick={() => setServings(effectiveBaseServings)}
                      className={`text-xs font-semibold text-[var(--chef-ink-muted)] hover:text-[var(--chef-ink)] underline cursor-pointer rounded-[0.3em] px-1 ${FOCUS_RING}`}
                    >
                      Reset ({effectiveBaseServings}p)
                    </button>
                  </div>
                )}

                {/* Categorized Ingredient List or Empty State */}
                {allIngredients.length === 0 ? (
                  <div className="py-6 text-center space-y-2.5">
                    <p className="text-xs text-[var(--chef-ink-muted)]">
                      No ingredients added yet.
                    </p>
                    <button
                      type="button"
                      onClick={() => openEditDrawer("ingredients")}
                      className={`h-9 px-3 rounded-[0.48em] border border-[var(--chef-border)] bg-[var(--chef-surface-warm)] hover:bg-[var(--chef-surface-warm-hover)] text-xs font-semibold text-[var(--chef-ink)] inline-flex items-center gap-1.5 cursor-pointer ${FOCUS_RING}`}
                    >
                      <Plus size={13} aria-hidden="true" />
                      <span>Add Ingredients</span>
                    </button>
                  </div>
                ) : (
                  <div
                    className={`space-y-4 lg:overflow-y-auto lg:pr-1 ${
                      recipe.video?.embedUrl
                        ? "lg:max-h-[calc(100vh-24rem)]"
                        : "lg:max-h-[calc(100vh-14rem)]"
                    }`}
                  >
                    {groupedIngredients.map((group) => {
                      const GroupIcon = group.Icon;

                      return (
                        <div key={group.id} className="space-y-1.5">
                          <div
                            className={`flex items-center justify-between px-2.5 py-1.5 rounded-[0.42em] border ${group.headerBg}`}
                          >
                            <div className="flex items-center gap-2 min-w-0">
                              <GroupIcon
                                size={13}
                                aria-hidden="true"
                                className={`shrink-0 ${group.iconColor}`}
                              />
                              <span className="text-xs font-semibold truncate">
                                {group.title}
                              </span>
                            </div>
                            <span className="text-[11px] font-semibold opacity-85 shrink-0 ml-2 tabular-nums">
                              {group.items.length}
                            </span>
                          </div>

                          <div className="divide-y divide-[var(--chef-border-subtle)]">
                            {group.items.map((ing) => {
                              const qty = formatScaledQty(ing.quantity);

                              return (
                                <div
                                  key={ing.originalIdx}
                                  className="flex items-center justify-between gap-3 py-2 px-1.5 text-[13px]"
                                >
                                  <div className="flex items-center gap-2 min-w-0">
                                    <span
                                      aria-hidden="true"
                                      className={`w-1.5 h-1.5 rounded-full shrink-0 ${group.dotColor}`}
                                    />
                                    <div className="truncate">
                                      <span className="font-semibold text-[var(--chef-ink)]">
                                        {ing.name}
                                      </span>
                                      {ing.notes && (
                                        <span className="text-xs text-[var(--chef-ink-muted)] ml-1.5">
                                          ({ing.notes})
                                        </span>
                                      )}
                                    </div>
                                  </div>

                                  {(qty !== "" || ing.unit) && (
                                    <span
                                      className={`px-2 py-0.5 rounded-[0.42em] text-[11px] font-semibold shrink-0 tabular-nums border ${group.qtyBadge}`}
                                    >
                                      {qty} {ing.unit}
                                    </span>
                                  )}
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </aside>

            {/* RIGHT COLUMN: Preparation Narrative */}
            <div
              id={!isDesktop ? stepsPanelId : undefined}
              role={!isDesktop ? "tabpanel" : undefined}
              aria-labelledby={!isDesktop ? stepsTabId : undefined}
              className={`lg:col-span-8 space-y-4 ${
                mobileSection === "ingredients" ? "hidden lg:block" : "block"
              }`}
            >
              {/* Preparation Section Header */}
              <div className="pb-3 border-b border-[var(--chef-border-subtle)] flex items-center justify-between gap-4">
                <div className="hidden lg:flex items-center gap-2">
                  <ListOrdered
                    size={17}
                    aria-hidden="true"
                    className="text-[var(--chef-accent-text)] shrink-0"
                  />
                  <h2
                    style={{
                      fontFamily:
                        '"Bricolage Grotesque", system-ui, sans-serif',
                      fontWeight: 575,
                      letterSpacing: "-0.02em",
                    }}
                    className="text-xl text-[var(--chef-ink)] leading-none"
                  >
                    Preparation
                  </h2>
                </div>

                <span className="lg:hidden text-xs font-semibold text-[var(--chef-ink-muted)]">
                  {totalSteps} {totalSteps === 1 ? "Step" : "Steps"} Total
                </span>

                <div className="flex items-center gap-2">
                  <span className="hidden lg:inline-block px-2.5 py-0.5 rounded-[0.42em] bg-[var(--chef-surface-warm)] text-[var(--chef-ink)] border border-[var(--chef-border-subtle)] text-xs font-semibold tabular-nums">
                    {totalSteps} {totalSteps === 1 ? "Step" : "Steps"}
                  </span>

                  <button
                    type="button"
                    onClick={() => openEditDrawer("steps")}
                    className={`inline-flex items-center gap-1.5 h-11 lg:h-8 px-3 rounded-[0.48em] border border-[var(--chef-border)] bg-[var(--chef-surface)] hover:bg-[var(--chef-surface-warm)] text-xs font-semibold text-[var(--chef-ink)] transition-colors cursor-pointer ${FOCUS_RING}`}
                  >
                    <Pencil size={11} aria-hidden="true" />
                    <span>Edit Steps</span>
                  </button>
                </div>
              </div>

              {/* Editorial Steps Stream or Empty State */}
              {totalSteps === 0 ? (
                <div className="py-10 rounded-[0.75em] border border-dashed border-[var(--chef-border)] bg-[var(--chef-surface)]/60 text-center space-y-2.5">
                  <p className="text-sm text-[var(--chef-ink-muted)]">
                    No preparation steps added yet.
                  </p>
                  <button
                    type="button"
                    onClick={() => openEditDrawer("steps")}
                    className={`h-10 px-4 rounded-[0.48em] bg-[var(--chef-ink)] hover:bg-[var(--chef-accent-hover)] text-[var(--chef-bg)] text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer ${FOCUS_RING}`}
                  >
                    <Plus size={14} aria-hidden="true" />
                    <span>Add Steps</span>
                  </button>
                </div>
              ) : (
                <div className="divide-y divide-[var(--chef-border-subtle)]">
                  {recipe.instructions?.map((step, idx) => {
                    const {
                      Icon: StepIcon,
                      label,
                      badgeClass,
                    } = getStepClassification(
                      `${step.title || ""} ${step.instruction || ""}`
                    );
                    const stepIngredients = getStepIngredients(step.instruction);
                    const durationLabel = formatStaticDuration(
                      step.timerDurationSeconds
                    );

                    return (
                      <article
                        key={step._id || step.stepNumber || idx}
                        className="py-5 first:pt-2 flex flex-col sm:flex-row gap-3 sm:gap-7"
                      >
                        {/* Step Meta Column */}
                        <div className="sm:w-36 shrink-0 flex sm:flex-col items-center sm:items-start justify-between sm:justify-start gap-2">
                          <div className="flex items-center gap-2">
                            <span className="w-7 h-7 rounded-[0.42em] flex items-center justify-center text-xs font-semibold bg-[var(--chef-ink)] text-[var(--chef-bg)] tabular-nums">
                              {String(step.stepNumber || idx + 1).padStart(2, "0")}
                            </span>

                            <span
                              className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-[0.42em] text-[11px] font-semibold border ${badgeClass}`}
                            >
                              <StepIcon size={11} aria-hidden="true" />
                              <span>{label}</span>
                            </span>
                          </div>

                          {durationLabel && (
                            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-[0.42em] bg-[var(--chef-surface-warm)] border border-[var(--chef-border-subtle)] text-xs font-semibold text-[var(--chef-ink)]">
                              <Clock
                                size={11}
                                aria-hidden="true"
                                className="text-[var(--chef-accent-text)]"
                              />
                              <span className="tabular-nums">{durationLabel}</span>
                            </div>
                          )}
                        </div>

                        {/* Step Narrative Column */}
                        <div className="flex-1 space-y-2.5 min-w-0">
                          {step.title && (
                            <h3
                              style={{
                                fontFamily:
                                  '"Bricolage Grotesque", system-ui, sans-serif',
                                fontWeight: 575,
                                letterSpacing: "-0.02em",
                              }}
                              className="text-lg text-[var(--chef-ink)] leading-snug"
                            >
                              {step.title}
                            </h3>
                          )}

                          <p className="text-[14.5px] text-[var(--chef-ink)] leading-relaxed">
                            {step.instruction}
                          </p>

                          {stepIngredients.length > 0 && (
                            <div className="pt-1 flex flex-wrap items-center gap-1.5">
                              <span className="text-xs font-semibold text-[var(--chef-ink-muted)] mr-0.5">
                                Uses:
                              </span>
                              {stepIngredients.map((item, i) => {
                                const qty = formatScaledQty(item.quantity);
                                const { Icon: ItemIcon, iconColor } =
                                  getIngredientMeta(item);

                                return (
                                  <span
                                    key={i}
                                    className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-[0.42em] text-xs font-medium bg-[var(--chef-surface)] border border-[var(--chef-border-subtle)] text-[var(--chef-ink)]"
                                  >
                                    <ItemIcon
                                      size={11}
                                      aria-hidden="true"
                                      className={iconColor}
                                    />
                                    <span>{item.name}</span>
                                    {(qty !== "" || item.unit) && (
                                      <span className="text-[var(--chef-accent-text)] font-semibold tabular-nums">
                                        ({`${qty} ${item.unit || ""}`.trim()})
                                      </span>
                                    )}
                                  </span>
                                );
                              })}
                            </div>
                          )}

                          {step.chefTip && (
                            <div className="mt-2.5 p-3.5 rounded-[0.65em] bg-[var(--chef-accent-glow)] border border-[var(--chef-border-subtle)] flex items-start gap-2.5 text-[13px] text-[var(--chef-ink)]">
                              <Lightbulb
                                size={15}
                                aria-hidden="true"
                                className="text-[var(--chef-accent-text)] shrink-0 mt-0.5"
                              />
                              <div className="leading-relaxed">
                                <strong className="font-semibold text-[var(--chef-accent-text)] mr-1.5">
                                  Chef&apos;s Note:
                                </strong>
                                <span>{step.chefTip}</span>
                              </div>
                            </div>
                          )}
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}

              {/* Tags Strip */}
              {recipe.tags && recipe.tags.length > 0 && (
                <div className="pt-4 border-t border-[var(--chef-border-subtle)] flex flex-wrap items-center gap-1.5">
                  <span className="text-xs font-semibold text-[var(--chef-ink-muted)] mr-1">
                    Tags:
                  </span>
                  {recipe.tags.map((tag, i) => (
                    <span
                      key={i}
                      className="px-2.5 py-0.5 rounded-[0.42em] text-xs font-medium bg-[var(--chef-surface-warm)] text-[var(--chef-ink-muted)] border border-[var(--chef-border-subtle)]"
                    >
                      #{tag}
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>
        </section>
      </main>

      {/* Mobile Floating Cook Mode CTA */}
      <div className="fixed bottom-[calc(1.25rem+env(safe-area-inset-bottom))] right-4 z-30 lg:hidden">
        <Link
          to={cookModeUrl}
          className={`inline-flex items-center gap-2 h-12 px-4.5 rounded-[0.48em] bg-[var(--chef-ink)] hover:bg-[var(--chef-accent-hover)] text-[var(--chef-bg)] font-semibold text-sm shadow-[0_10px_28px_rgba(18,14,12,0.28)] border-2 border-[var(--chef-bg)] active:scale-[0.97] transition-all ${FOCUS_RING}`}
        >
          <Flame size={15} aria-hidden="true" className="text-amber-300" />
          <span>Cook Mode</span>
        </Link>
      </div>

      {/* Edit Drawer */}
      <RecipeEditDrawer
        isOpen={isDrawerOpen}
        section={activeEditSection}
        recipe={recipe}
        onClose={closeEditDrawer}
        onSaved={handleRecipeUpdated}
      />
    </div>
  );
};

export default RecipeDetail;
