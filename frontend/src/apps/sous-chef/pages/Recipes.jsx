import React, {
  useState,
  useMemo,
  useEffect,
  useCallback,
  useRef,
  useId,
} from "react";
import { useNavigate } from "react-router-dom";
import {
  ChefHat,
  Loader2,
  Search,
  ArrowUpDown,
  LayoutGrid,
  BookOpen,
  BookMarked,
  Layers,
  ChevronDown,
  Check,
  Utensils,
  ConciergeBell,
  ChevronsDownUp,
  ChevronsUpDown,
  SlidersHorizontal,
  X,
  RotateCcw,
  Plus,
  AlertCircle,
} from "lucide-react";
import { useNavbarActions } from "../../../shared/components/navbar/NavbarActionContext";
import AddRecipeModal from "../components/AddRecipeModal";
import BistroMenuView from "../components/Recipies/BistroMenuView";
import CarteMenuView from "../components/Recipies/CarteMenuView";
import BookMenuView from "../components/Recipies/BookMenuView";
import { classifyMenuSection } from "../components/Recipies/recipeMenuUtils";
import { useApi } from "../../../shared/hooks/useApi";
import { toast } from "sonner";
import "../styles/theme.css";
import "../styles/font.css";

const FOCUS_RING =
  "focus-visible:outline-2 focus-visible:outline-[var(--chef-ink)] focus-visible:outline-offset-2";

const MAIN_INGREDIENT_RULES = [
  {
    label: "Paneer & Cheese Specialties",
    keywords: ["paneer", "cottage cheese", "cheese angoori"],
  },
  {
    label: "Rice, Biryani & Khichdi",
    keywords: [
      "rice",
      "chawal",
      "khichdi",
      "biryani",
      "pulao",
      "basmati",
      "bhaat",
    ],
  },
  {
    label: "Dal, Chole & Pulses",
    keywords: [
      "dal",
      "lentil",
      "toor",
      "moong",
      "masoor",
      "chana",
      "urad",
      "chole",
      "rajma",
      "usal",
    ],
  },
  {
    label: "Artisanal Pasta & Noodles",
    keywords: [
      "pasta",
      "spaghetti",
      "penne",
      "noodle",
      "macaroni",
      "hakka",
      "maggi",
    ],
  },
  {
    label: "Bread, Pav, Wraps & Burgers",
    keywords: [
      "pav",
      "bread",
      "toast",
      "frankie",
      "burger",
      "sandwich",
      "burrito",
      "taco",
      "quesadilla",
      "dabeli",
      "puff",
    ],
  },
  {
    label: "Potato (Aloo) Creations",
    keywords: ["aloo", "potato", "batata", "fries"],
  },
  {
    label: "Farsan, Chilla & Besan",
    keywords: [
      "besan",
      "gram flour",
      "dhokla",
      "khaman",
      "khandvi",
      "locho",
      "idla",
      "chilla",
      "poha",
      "oats",
    ],
  },
  {
    label: "Seasonal Vegetables (Shaak)",
    keywords: [
      "bhindi",
      "tameta",
      "tomato",
      "gobi",
      "cauliflower",
      "palak",
      "spinach",
      "methi",
      "baingan",
      "brinjal",
      "cabbage",
      "lauki",
      "mix veg",
      "mushroom",
    ],
  },
  {
    label: "Mithai, Waffles & Desserts",
    keywords: [
      "halwa",
      "kheer",
      "laddoo",
      "sweet",
      "dessert",
      "mithai",
      "cake",
      "waffle",
      "pancake",
      "nutella",
    ],
  },
];

const GROUP_OPTIONS = [
  { id: "SECTION", label: "Menu Section" },
  { id: "CUISINE", label: "Cuisine" },
  { id: "INGREDIENT", label: "Ingredient" },
  { id: "NONE", label: "All Dishes" },
];

const SORT_OPTIONS = [
  { id: "title-asc", label: "A–Z" },
  { id: "title-desc", label: "Z–A" },
  { id: "time-asc", label: "Fastest" },
  { id: "time-desc", label: "Slowest" },
];

const DIETARY_FILTERS = [
  { id: "JAIN", code: "J", label: "Jain", flag: "isJain" },
  {
    id: "SWAMINARAYAN",
    code: "SW",
    label: "Swaminarayan",
    flag: "isSwaminarayan",
  },
  { id: "VEGAN", code: "VG", label: "Vegan", flag: "isVegan" },
  { id: "GLUTEN_FREE", code: "GF", label: "Gluten-Free", flag: "isGlutenFree" },
];

const EDITION_OPTIONS = [
  {
    id: "BISTRO",
    label: "Bistro",
    title: "Bistro Course Boxes",
    icon: LayoutGrid,
  },
  {
    id: "INDEX",
    label: "Carte",
    title: "Chef's Tasting Carte",
    icon: BookOpen,
  },
  {
    id: "BOOK",
    label: "Book",
    title: "Menu Book Edition",
    icon: BookMarked,
  },
];

/**
 * Accessible warm-folio listbox select matching the Auth & Navbar design language.
 */
const FolioSelect = ({
  icon: Icon,
  prefix,
  value,
  options,
  onChange,
  className = "",
  align = "left",
}) => {
  const [open, setOpen] = useState(false);
  const containerRef = useRef(null);
  const triggerRef = useRef(null);
  const listboxRef = useRef(null);
  const listboxId = useId();

  const closeMenu = useCallback(({ restoreFocus = false } = {}) => {
    setOpen(false);
    if (restoreFocus) {
      requestAnimationFrame(() => triggerRef.current?.focus());
    }
  }, []);

  useEffect(() => {
    if (!open) return;

    const frame = requestAnimationFrame(() => {
      const selected =
        listboxRef.current?.querySelector('[aria-selected="true"]') ||
        listboxRef.current?.querySelector('[role="option"]');
      selected?.focus();
    });

    const handleOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        closeMenu();
      }
    };

    const handleKeyDown = (e) => {
      if (e.key === "Escape") {
        e.preventDefault();
        closeMenu({ restoreFocus: true });
        return;
      }

      const items = Array.from(
        listboxRef.current?.querySelectorAll('[role="option"]') || []
      );
      if (!items.length) return;

      const idx = items.indexOf(document.activeElement);
      if (e.key === "ArrowDown") {
        e.preventDefault();
        items[(idx + 1) % items.length]?.focus();
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        items[(idx - 1 + items.length) % items.length]?.focus();
      } else if (e.key === "Home") {
        e.preventDefault();
        items[0]?.focus();
      } else if (e.key === "End") {
        e.preventDefault();
        items[items.length - 1]?.focus();
      }
    };

    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("touchstart", handleOutside);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      cancelAnimationFrame(frame);
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("touchstart", handleOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open, closeMenu]);

  const handleBlur = (e) => {
    if (containerRef.current && !containerRef.current.contains(e.relatedTarget)) {
      closeMenu();
    }
  };

  const current = options.find((o) => o.id === value) || options[0];
  const isFiltered =
    value !== "ALL" && (prefix === "Cuisine" || prefix === "Course");

  return (
    <div
      ref={containerRef}
      onBlur={handleBlur}
      className={`relative ${className}`}
    >
      <button
        ref={triggerRef}
        type="button"
        onClick={() => (open ? closeMenu({ restoreFocus: true }) : setOpen(true))}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listboxId}
        className={`w-full h-10 px-3 rounded-[0.48em] border text-[13px] flex items-center justify-between gap-2 transition-colors cursor-pointer whitespace-nowrap ${FOCUS_RING} ${
          isFiltered
            ? "border-[var(--chef-accent-text)] bg-[var(--chef-accent-glow)] text-[var(--chef-accent-text)]"
            : "border-[var(--chef-border)] bg-[var(--chef-surface)] hover:bg-[var(--chef-surface-warm)] text-[var(--chef-ink)]"
        }`}
      >
        <div className="flex items-center gap-1.5 min-w-0">
          {Icon && (
            <Icon
              size={14}
              aria-hidden="true"
              className="text-[var(--chef-accent-text)] shrink-0"
            />
          )}
          {prefix && (
            <span className="text-[var(--chef-ink-muted)] font-medium shrink-0">
              {prefix}:
            </span>
          )}
          <span className="font-semibold truncate">{current?.label}</span>
        </div>
        <ChevronDown
          size={14}
          aria-hidden="true"
          className={`text-[var(--chef-ink-muted)] shrink-0 transition-transform duration-150 ${
            open ? "rotate-180 text-[var(--chef-accent-text)]" : ""
          }`}
        />
      </button>

      {open && (
        <div
          id={listboxId}
          ref={listboxRef}
          role="listbox"
          aria-label={prefix || "Select option"}
          className={`absolute ${
            align === "right" ? "right-0" : "left-0"
          } mt-1.5 min-w-52 w-max max-w-68 rounded-[0.75em] overflow-hidden border border-[var(--chef-border-subtle)] bg-[var(--chef-surface)] shadow-[0_18px_42px_rgba(18,14,12,0.14)] py-1 z-30 max-h-68 overflow-y-auto`}
        >
          {options.map((opt) => {
            const active = opt.id === value;
            return (
              <button
                key={opt.id}
                type="button"
                role="option"
                aria-selected={active}
                onClick={() => {
                  onChange(opt.id);
                  closeMenu({ restoreFocus: true });
                }}
                className={`w-full flex items-center justify-between min-h-10 px-3.5 py-2 text-[13px] transition-colors cursor-pointer text-left ${FOCUS_RING} ${
                  active
                    ? "bg-[var(--chef-ink)] text-[var(--chef-bg)] font-semibold"
                    : "text-[var(--chef-ink)] hover:bg-[var(--chef-surface-warm)] font-medium"
                }`}
              >
                <span className="truncate">{opt.label}</span>
                {active && (
                  <Check
                    size={14}
                    strokeWidth={2.5}
                    aria-hidden="true"
                    className="shrink-0 ml-2"
                  />
                )}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};

const Recipes = () => {
  const navigate = useNavigate();
  const { request } = useApi();

  // Data & Modal State
  const [recipes, setRecipes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [fetchError, setFetchError] = useState(null);
  const [isAddRecipeOpen, setIsAddRecipeOpen] = useState(false);

  // Filter & Grouping State
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCuisine, setSelectedCuisine] = useState("ALL");
  const [selectedCourse, setSelectedCourse] = useState("ALL");
  const [selectedDietary, setSelectedDietary] = useState(null);
  const [groupBy, setGroupBy] = useState("SECTION");
  const [sortBy, setSortBy] = useState("title-asc");
  const [isMobileFiltersOpen, setIsMobileFiltersOpen] = useState(false);

  // Collapsible Sections State
  const [collapsedSections, setCollapsedSections] = useState({});

  // Persisted 3-View Switcher State ("BISTRO" | "INDEX" | "BOOK")
  const [menuStyle, setMenuStyle] = useState(() => {
    const saved = localStorage.getItem("sous-chef-menu-edition");
    return saved === "BISTRO" || saved === "INDEX" || saved === "BOOK"
      ? saved
      : "BISTRO";
  });

  const handleSelectMenuStyle = (styleId) => {
    setMenuStyle(styleId);
    localStorage.setItem("sous-chef-menu-edition", styleId);
  };

  // Fetch Recipes
  const fetchRecipes = useCallback(async () => {
    setLoading(true);
    setFetchError(null);
    try {
      const response = await request("/recipes", "GET");
      if (response && response.success && Array.isArray(response.data)) {
        setRecipes(response.data);
      } else if (Array.isArray(response?.data)) {
        setRecipes(response.data);
      } else if (Array.isArray(response)) {
        setRecipes(response);
      } else {
        setRecipes([]);
      }
    } catch (err) {
      console.error("Fetch Recipes Error:", err);
      const message = err?.message || "Failed to load recipes from server.";
      setFetchError(message);
      toast.error(message);
      setRecipes([]);
    } finally {
      setLoading(false);
    }
  }, [request]);

  useEffect(() => {
    fetchRecipes();
  }, [fetchRecipes]);

  const handleRecipeCreated = (newRecipe) => {
    setRecipes((prev) => [newRecipe, ...prev]);
  };

  // Dynamically derive available cuisines from the recipe catalog
  const cuisineOptions = useMemo(() => {
    const uniqueCuisines = new Set();
    recipes.forEach((r) => {
      if (r.cuisine && r.cuisine.trim()) {
        uniqueCuisines.add(r.cuisine.trim());
      }
    });
    const sorted = Array.from(uniqueCuisines).sort((a, b) => a.localeCompare(b));
    return [
      { id: "ALL", label: "All Cuisines" },
      ...sorted.map((c) => ({ id: c, label: c })),
    ];
  }, [recipes]);

  // Dynamically derive available course types from the recipe catalog
  const courseOptions = useMemo(() => {
    const uniqueCourses = new Set();
    recipes.forEach((r) => {
      if (r.courseType && r.courseType.trim()) {
        uniqueCourses.add(r.courseType.trim());
      }
    });
    const sorted = Array.from(uniqueCourses).sort((a, b) => a.localeCompare(b));
    return [
      { id: "ALL", label: "All Courses" },
      ...sorted.map((c) => ({ id: c, label: c })),
    ];
  }, [recipes]);

  const detectMainIngredientGroup = useCallback((recipe) => {
    const title = (recipe.title || "").toLowerCase();
    const ingredients = (recipe.ingredients || [])
      .map((ing) => (typeof ing === "string" ? ing : ing.name || "").toLowerCase())
      .join(" ");
    const tags = (recipe.tags || []).join(" ").toLowerCase();
    const searchableText = `${title} ${ingredients} ${tags}`;

    for (const rule of MAIN_INGREDIENT_RULES) {
      if (rule.keywords.some((kw) => searchableText.includes(kw))) {
        return rule.label;
      }
    }
    return "House Specialties";
  }, []);

  // Filtered & Sorted Recipes
  const processedRecipes = useMemo(() => {
    const list = recipes.filter((item) => {
      if (selectedCuisine !== "ALL") {
        const itemCuisine = (item.cuisine || "").trim();
        if (itemCuisine !== selectedCuisine) return false;
      }

      if (selectedCourse !== "ALL") {
        const itemCourse = (item.courseType || "").trim();
        if (itemCourse !== selectedCourse) return false;
      }

      if (selectedDietary) {
        const diet = DIETARY_FILTERS.find((d) => d.id === selectedDietary);
        if (diet) {
          const hasFlag = Boolean(item.dietaryFlags?.[diet.flag]);
          const hasTag = item.tags?.some(
            (t) =>
              t.toLowerCase() === diet.label.toLowerCase() ||
              t.toLowerCase() === diet.code.toLowerCase()
          );
          if (!hasFlag && !hasTag) return false;
        }
      }

      if (searchTerm.trim()) {
        const query = searchTerm.toLowerCase().trim();
        const matchesTitle = item.title?.toLowerCase().includes(query);
        const matchesDescription = item.description?.toLowerCase().includes(query);
        const matchesCuisine = item.cuisine?.toLowerCase().includes(query);
        const matchesCourse = item.courseType?.toLowerCase().includes(query);
        const matchesTags = item.tags?.some((t) =>
          t.toLowerCase().includes(query)
        );
        const matchesIngredients = item.ingredients?.some((ing) => {
          const name = typeof ing === "string" ? ing : ing.name || "";
          return name.toLowerCase().includes(query);
        });
        if (
          !matchesTitle &&
          !matchesDescription &&
          !matchesCuisine &&
          !matchesCourse &&
          !matchesTags &&
          !matchesIngredients
        ) {
          return false;
        }
      }

      return true;
    });

    list.sort((a, b) => {
      const timeA = (a.prepTimeMinutes || 0) + (a.cookTimeMinutes || 0);
      const timeB = (b.prepTimeMinutes || 0) + (b.cookTimeMinutes || 0);

      switch (sortBy) {
        case "title-asc":
          return (a.title || "").localeCompare(b.title || "");
        case "title-desc":
          return (b.title || "").localeCompare(a.title || "");
        case "time-asc":
          return timeA - timeB;
        case "time-desc":
          return timeB - timeA;
        default:
          return 0;
      }
    });

    return list;
  }, [
    recipes,
    selectedCuisine,
    selectedCourse,
    selectedDietary,
    searchTerm,
    sortBy,
  ]);

  // Grouped Sections
  const groupedSections = useMemo(() => {
    if (groupBy === "NONE") {
      return [
        { groupName: "Complete À La Carte Repertoire", items: processedRecipes },
      ];
    }

    const groups = {};
    processedRecipes.forEach((recipe) => {
      let key = "General";
      if (groupBy === "SECTION") {
        key = classifyMenuSection(recipe);
      } else if (groupBy === "CUISINE") {
        key = recipe.cuisine || "House Classics";
      } else if (groupBy === "INGREDIENT") {
        key = detectMainIngredientGroup(recipe);
      }

      if (!groups[key]) groups[key] = [];
      groups[key].push(recipe);
    });

    return Object.keys(groups)
      .sort((a, b) => a.localeCompare(b))
      .map((key) => ({
        groupName: key,
        items: groups[key],
      }));
  }, [processedRecipes, groupBy, detectMainIngredientGroup]);

  // Collapse / Expand Helpers
  const toggleSection = (groupName) => {
    setCollapsedSections((prev) => ({
      ...prev,
      [groupName]: !prev[groupName],
    }));
  };

  const areAllCollapsed = useMemo(() => {
    if (groupedSections.length === 0) return false;
    return groupedSections.every((sec) =>
      Boolean(collapsedSections[sec.groupName])
    );
  }, [groupedSections, collapsedSections]);

  const handleToggleCollapseAll = () => {
    if (areAllCollapsed) {
      setCollapsedSections({});
    } else {
      const next = {};
      groupedSections.forEach((sec) => {
        next[sec.groupName] = true;
      });
      setCollapsedSections(next);
    }
  };

  const activeFilterCount = useMemo(() => {
    let count = 0;
    if (selectedCuisine !== "ALL") count++;
    if (selectedCourse !== "ALL") count++;
    if (selectedDietary) count++;
    if (groupBy !== "SECTION") count++;
    if (sortBy !== "title-asc") count++;
    return count;
  }, [selectedCuisine, selectedCourse, selectedDietary, groupBy, sortBy]);

  const activeFiltersLabel = useMemo(() => {
    const parts = [];
    if (selectedCuisine !== "ALL") parts.push(selectedCuisine);
    if (selectedCourse !== "ALL") parts.push(selectedCourse);
    if (selectedDietary) {
      const diet = DIETARY_FILTERS.find((d) => d.id === selectedDietary);
      if (diet) parts.push(diet.label);
    }
    if (searchTerm.trim()) parts.push(`"${searchTerm.trim()}"`);
    return parts.join(" • ");
  }, [selectedCuisine, selectedCourse, selectedDietary, searchTerm]);

  const hasActiveFilters =
    searchTerm.trim() !== "" ||
    selectedCuisine !== "ALL" ||
    selectedCourse !== "ALL" ||
    Boolean(selectedDietary);

  const clearAllFilters = () => {
    setSearchTerm("");
    setSelectedCuisine("ALL");
    setSelectedCourse("ALL");
    setSelectedDietary(null);
    setGroupBy("SECTION");
    setSortBy("title-asc");
  };

  const openDetails = (id) => navigate(`/sous-chef/recipes/${id}`);
  const openCookMode = (e, id) => {
    e.stopPropagation();
    navigate(`/sous-chef/recipes/cook-mode?recipeId=${id}`);
  };

  useNavbarActions({
    onPrimary: () => setIsAddRecipeOpen(true),
    primaryLabel: "Add Recipe",
  });

  return (
    <div
      style={{ fontFamily: '"Familjen Grotesk", system-ui, sans-serif' }}
      className="min-h-screen w-full bg-[var(--chef-bg)] text-[var(--chef-ink)] transition-colors duration-300 pb-24"
    >
      <main className="w-full max-w-[120rem] mx-auto px-3.5 sm:px-8 lg:px-12 2xl:px-16 pt-5 sm:pt-8">
        {/* ================================================================= */}
        {/* EDITORIAL FOLIO MASTHEAD (MATCHING AUTH & NAVBAR)                 */}
        {/* ================================================================= */}
        <header className="mb-6 sm:mb-8">
          <div className="pb-5 sm:pb-6 border-b border-[var(--chef-border-subtle)] flex flex-col lg:flex-row lg:items-end justify-between gap-4 sm:gap-6">
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-2.5">
                <span className="px-2.5 py-0.5 rounded-[0.48em] text-[11px] font-semibold bg-[var(--chef-accent-glow)] text-[var(--chef-accent-text)] border border-[var(--chef-border-subtle)]">
                  शाही रसोई · House Repertoire
                </span>
                <span className="px-2.5 py-0.5 rounded-[0.48em] text-[11px] font-semibold bg-[var(--chef-surface-warm)] text-[var(--chef-ink)] border border-[var(--chef-border-subtle)] tabular-nums">
                  {processedRecipes.length}{" "}
                  {processedRecipes.length === 1 ? "Selection" : "Selections"}
                </span>
              </div>

              <h1
                style={{
                  fontFamily: '"Bricolage Grotesque", system-ui, sans-serif',
                  fontWeight: 575,
                  letterSpacing: "-0.03em",
                  lineHeight: 1.0,
                }}
                className="text-4xl sm:text-5xl lg:text-6xl text-[var(--chef-ink)]"
              >
                Off the{" "}
                <span className="text-[var(--chef-accent-text)]">Menu</span>
              </h1>
              <p className="mt-2 text-sm sm:text-[15px] text-[var(--chef-ink-muted)] max-w-xl leading-relaxed">
                An exhaustive list of things we swear we know how to cook.
              </p>
            </div>

            {/* Interactive Dietary Quick-Filters */}
            <div className="flex flex-col lg:items-end gap-2">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-[var(--chef-ink-muted)]">
                Dietary Filter
              </span>
              <div
                role="group"
                aria-label="Dietary quick filters"
                className="flex flex-wrap items-center gap-1.5 sm:gap-2"
              >
                {DIETARY_FILTERS.map((diet) => {
                  const active = selectedDietary === diet.id;
                  return (
                    <button
                      key={diet.id}
                      type="button"
                      aria-pressed={active}
                      onClick={() =>
                        setSelectedDietary((prev) =>
                          prev === diet.id ? null : diet.id
                        )
                      }
                      className={`h-9 sm:h-8.5 px-2.5 rounded-[0.48em] border text-xs font-medium inline-flex items-center gap-1.5 transition-colors cursor-pointer ${FOCUS_RING} ${
                        active
                          ? "bg-[var(--chef-ink)] text-[var(--chef-bg)] border-[var(--chef-ink)]"
                          : "bg-[var(--chef-surface-warm)] hover:bg-[var(--chef-surface-warm-hover)] text-[var(--chef-ink)] border-[var(--chef-border-subtle)]"
                      }`}
                    >
                      <span
                        className={`text-[11px] font-semibold ${
                          active
                            ? "text-amber-300"
                            : "text-[var(--chef-accent-text)]"
                        }`}
                      >
                        [{diet.code}]
                      </span>
                      <span>{diet.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* =============================================================== */}
          {/* UNIFIED CONTROL BAR                                             */}
          {/* =============================================================== */}
          <div className="pt-4 flex flex-col xl:flex-row items-stretch xl:items-center justify-between gap-2.5">
            {/* Search + Mobile Filter Trigger + Mobile View Switcher */}
            <div className="flex items-center gap-2 flex-1 min-w-0">
              <div className="relative flex-1 xl:max-w-sm min-w-0">
                <Search
                  size={15}
                  aria-hidden="true"
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--chef-ink-muted)] pointer-events-none"
                />
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Search dishes, ingredients..."
                  aria-label="Search dishes or ingredients"
                  className={`w-full h-10 pl-9 pr-10 rounded-[0.48em] border border-[var(--chef-border)] bg-[var(--chef-surface)] text-[13.5px] text-[var(--chef-ink)] placeholder:text-[var(--chef-ink-muted)] focus:border-[var(--chef-ink)] transition-colors ${FOCUS_RING}`}
                />
                {searchTerm && (
                  <button
                    type="button"
                    onClick={() => setSearchTerm("")}
                    aria-label="Clear search"
                    className={`absolute right-1 top-1/2 -translate-y-1/2 w-8 h-8 rounded-[0.38em] flex items-center justify-center text-[var(--chef-ink-muted)] hover:text-[var(--chef-ink)] hover:bg-[var(--chef-surface-warm)] transition-colors cursor-pointer ${FOCUS_RING}`}
                  >
                    <X size={14} aria-hidden="true" />
                  </button>
                )}
              </div>

              {/* Mobile / Tablet Expandable Filters Drawer Trigger (< xl) */}
              <button
                type="button"
                onClick={() => setIsMobileFiltersOpen((prev) => !prev)}
                aria-expanded={isMobileFiltersOpen}
                aria-label="Toggle menu filters"
                className={`xl:hidden h-10 px-3 rounded-[0.48em] border inline-flex items-center justify-center gap-1.5 text-[13px] font-semibold transition-colors cursor-pointer shrink-0 ${FOCUS_RING} ${
                  isMobileFiltersOpen || activeFilterCount > 0
                    ? "border-[var(--chef-accent-text)] bg-[var(--chef-accent-glow)] text-[var(--chef-accent-text)]"
                    : "border-[var(--chef-border)] bg-[var(--chef-surface)] hover:bg-[var(--chef-surface-warm)] text-[var(--chef-ink)]"
                }`}
              >
                <SlidersHorizontal
                  size={14}
                  aria-hidden="true"
                  className="text-[var(--chef-accent-text)] shrink-0"
                />
                <span className="hidden sm:inline">Filters</span>
                {activeFilterCount > 0 && (
                  <span className="px-1.5 py-0.5 rounded-[0.35em] bg-[var(--chef-ink)] text-[var(--chef-bg)] text-[11px] font-bold tabular-nums leading-none">
                    {activeFilterCount}
                  </span>
                )}
              </button>

              {/* Mobile / Tablet 3-Edition Toggle (< xl) */}
              <div
                role="group"
                aria-label="Menu view edition"
                className="xl:hidden inline-flex items-center h-10 rounded-[0.48em] overflow-hidden border border-[var(--chef-border)] bg-[var(--chef-surface)] divide-x divide-[var(--chef-border-subtle)] shrink-0"
              >
                {EDITION_OPTIONS.map((ed) => {
                  const Icon = ed.icon;
                  const active = menuStyle === ed.id;
                  return (
                    <button
                      key={ed.id}
                      type="button"
                      onClick={() => handleSelectMenuStyle(ed.id)}
                      aria-pressed={active}
                      aria-label={ed.title}
                      title={ed.title}
                      className={`h-full px-2.5 sm:px-3 inline-flex items-center justify-center gap-1.5 text-xs font-semibold transition-colors cursor-pointer ${FOCUS_RING} ${
                        active
                          ? "bg-[var(--chef-ink)] text-[var(--chef-bg)]"
                          : "text-[var(--chef-ink-muted)] hover:bg-[var(--chef-surface-warm)] hover:text-[var(--chef-ink)]"
                      }`}
                    >
                      <Icon size={14} aria-hidden="true" />
                      <span className="hidden sm:inline">{ed.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Expandable Filter Tray on Mobile/Tablet; Untruncated Inline on Desktop (xl+) */}
            <div
              className={`${
                isMobileFiltersOpen
                  ? "grid grid-cols-1 sm:grid-cols-2 p-3 rounded-[0.75em] border border-[var(--chef-border-subtle)] bg-[var(--chef-surface-warm)]"
                  : "hidden"
              } xl:flex xl:flex-wrap xl:p-0 xl:border-0 xl:bg-transparent items-center gap-2 shrink-0`}
            >
              <FolioSelect
                icon={Utensils}
                prefix="Cuisine"
                value={selectedCuisine}
                options={cuisineOptions}
                onChange={setSelectedCuisine}
                className="w-full xl:w-auto"
              />

              <FolioSelect
                icon={ConciergeBell}
                prefix="Course"
                value={selectedCourse}
                options={courseOptions}
                onChange={setSelectedCourse}
                className="w-full xl:w-auto"
              />

              <FolioSelect
                icon={Layers}
                prefix="Group"
                value={groupBy}
                options={GROUP_OPTIONS}
                onChange={setGroupBy}
                className="w-full xl:w-auto"
              />

              <FolioSelect
                icon={ArrowUpDown}
                prefix="Sort"
                value={sortBy}
                options={SORT_OPTIONS}
                onChange={setSortBy}
                align="right"
                className="w-full xl:w-auto"
              />

              {menuStyle !== "BOOK" && groupedSections.length > 1 && (
                <button
                  type="button"
                  onClick={handleToggleCollapseAll}
                  className={`sm:col-span-2 xl:col-span-1 w-full xl:w-auto h-10 px-3 rounded-[0.48em] border border-[var(--chef-border)] bg-[var(--chef-surface)] hover:bg-[var(--chef-surface-warm)] text-[var(--chef-ink)] inline-flex items-center justify-center gap-1.5 text-[13px] font-semibold transition-colors cursor-pointer shrink-0 whitespace-nowrap ${FOCUS_RING}`}
                  title={
                    areAllCollapsed
                      ? "Expand All Sections"
                      : "Collapse All Sections"
                  }
                >
                  {areAllCollapsed ? (
                    <>
                      <ChevronsUpDown
                        size={14}
                        aria-hidden="true"
                        className="text-[var(--chef-accent-text)]"
                      />
                      <span>Expand All</span>
                    </>
                  ) : (
                    <>
                      <ChevronsDownUp
                        size={14}
                        aria-hidden="true"
                        className="text-[var(--chef-accent-text)]"
                      />
                      <span>Collapse All</span>
                    </>
                  )}
                </button>
              )}

              {/* Desktop 3-Edition Switcher with Labels */}
              <div
                role="group"
                aria-label="Menu view edition"
                className="hidden xl:inline-flex items-center h-10 rounded-[0.48em] overflow-hidden border border-[var(--chef-border)] bg-[var(--chef-surface)] divide-x divide-[var(--chef-border-subtle)] shrink-0"
              >
                {EDITION_OPTIONS.map((ed) => {
                  const Icon = ed.icon;
                  const active = menuStyle === ed.id;
                  return (
                    <button
                      key={ed.id}
                      type="button"
                      onClick={() => handleSelectMenuStyle(ed.id)}
                      aria-pressed={active}
                      aria-label={ed.title}
                      title={ed.title}
                      className={`h-full px-3 inline-flex items-center justify-center gap-1.5 text-[13px] font-semibold transition-colors cursor-pointer ${FOCUS_RING} ${
                        active
                          ? "bg-[var(--chef-ink)] text-[var(--chef-bg)]"
                          : "text-[var(--chef-ink-muted)] hover:bg-[var(--chef-surface-warm)] hover:text-[var(--chef-ink)]"
                      }`}
                    >
                      <Icon size={14} aria-hidden="true" />
                      <span>{ed.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </header>

        {/* ================================================================= */}
        {/* LOADING, ERROR, EMPTY & MENU VIEWS                                */}
        {/* ================================================================= */}
        {loading ? (
          <div className="py-28 flex flex-col items-center justify-center text-[var(--chef-ink-muted)] gap-3">
            <Loader2
              size={30}
              aria-hidden="true"
              className="animate-spin text-[var(--chef-accent-text)]"
            />
            <p className="text-sm font-semibold text-[var(--chef-accent-text)]">
              Setting the kitchen menu…
            </p>
          </div>
        ) : fetchError ? (
          <div className="my-12 max-w-md mx-auto rounded-[0.75em] border border-[var(--chef-border-subtle)] bg-[var(--chef-surface)] p-8 text-center shadow-[0_12px_32px_rgba(18,14,12,0.06)]">
            <div className="w-11 h-11 rounded-[0.48em] bg-[#FDF2EC] text-[#9A3412] flex items-center justify-center mx-auto mb-3">
              <AlertCircle size={22} aria-hidden="true" />
            </div>
            <h2
              style={{
                fontFamily: '"Bricolage Grotesque", system-ui, sans-serif',
                fontWeight: 575,
                letterSpacing: "-0.02em",
              }}
              className="text-xl text-[var(--chef-ink)]"
            >
              Could not load recipes
            </h2>
            <p className="text-sm text-[var(--chef-ink-muted)] mt-1.5">
              {fetchError}
            </p>
            <button
              type="button"
              onClick={fetchRecipes}
              className={`mt-5 h-10 px-4 rounded-[0.48em] bg-[var(--chef-ink)] hover:bg-[var(--chef-accent-hover)] text-[var(--chef-bg)] text-sm font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer ${FOCUS_RING}`}
            >
              <RotateCcw size={15} aria-hidden="true" />
              <span>Retry</span>
            </button>
          </div>
        ) : recipes.length === 0 ? (
          <div className="my-12 max-w-md mx-auto rounded-[0.75em] border border-[var(--chef-border-subtle)] bg-[var(--chef-surface)] p-8 text-center shadow-[0_12px_32px_rgba(18,14,12,0.06)]">
            <div className="w-11 h-11 rounded-[0.48em] bg-[var(--chef-surface-warm)] text-[var(--chef-accent-text)] flex items-center justify-center mx-auto mb-3">
              <ChefHat size={22} aria-hidden="true" />
            </div>
            <h2
              style={{
                fontFamily: '"Bricolage Grotesque", system-ui, sans-serif',
                fontWeight: 575,
                letterSpacing: "-0.02em",
              }}
              className="text-xl text-[var(--chef-ink)]"
            >
              Your Kitchen Menu is Empty
            </h2>
            <p className="text-sm text-[var(--chef-ink-muted)] mt-1.5">
              Add your first family recipe to start building the repertoire.
            </p>
            <button
              type="button"
              onClick={() => setIsAddRecipeOpen(true)}
              className={`mt-5 h-10 px-4 rounded-[0.48em] bg-[var(--chef-ink)] hover:bg-[var(--chef-accent-hover)] text-[var(--chef-bg)] text-sm font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer ${FOCUS_RING}`}
            >
              <Plus size={15} aria-hidden="true" />
              <span>Add First Recipe</span>
            </button>
          </div>
        ) : processedRecipes.length === 0 ? (
          <div className="my-12 max-w-md mx-auto rounded-[0.75em] border border-[var(--chef-border-subtle)] bg-[var(--chef-surface)] p-8 text-center shadow-[0_12px_32px_rgba(18,14,12,0.06)]">
            <ChefHat
              size={34}
              aria-hidden="true"
              className="mx-auto text-[var(--chef-ink-muted)] mb-3"
            />
            <h2
              style={{
                fontFamily: '"Bricolage Grotesque", system-ui, sans-serif',
                fontWeight: 575,
                letterSpacing: "-0.02em",
              }}
              className="text-xl text-[var(--chef-ink)]"
            >
              Nothing on the Menu Matches
            </h2>
            <p className="text-sm text-[var(--chef-ink-muted)] mt-1.5">
              Try clearing your active filters or adding a new dish to the
              kitchen archive.
            </p>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={clearAllFilters}
                className={`mt-5 h-10 px-4 rounded-[0.48em] bg-[var(--chef-ink)] hover:bg-[var(--chef-accent-hover)] text-[var(--chef-bg)] text-sm font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer ${FOCUS_RING}`}
              >
                <RotateCcw size={14} aria-hidden="true" />
                <span>Reset Filters</span>
              </button>
            )}
          </div>
        ) : (
          <>
            {menuStyle === "BISTRO" && (
              <BistroMenuView
                groupedSections={groupedSections}
                collapsedSections={collapsedSections}
                onToggleSection={toggleSection}
                onOpenDetails={openDetails}
                onOpenCookMode={openCookMode}
                groupBy={groupBy}
                activeFiltersLabel={activeFiltersLabel}
              />
            )}

            {menuStyle === "INDEX" && (
              <CarteMenuView
                groupedSections={groupedSections}
                collapsedSections={collapsedSections}
                onToggleSection={toggleSection}
                onOpenDetails={openDetails}
                onOpenCookMode={openCookMode}
                groupBy={groupBy}
                activeFiltersLabel={activeFiltersLabel}
              />
            )}

            {menuStyle === "BOOK" && (
              <BookMenuView
                groupedSections={groupedSections}
                onOpenDetails={openDetails}
                onOpenCookMode={openCookMode}
                groupBy={groupBy}
              />
            )}
          </>
        )}
      </main>

      {/* ADD RECIPE MODAL */}
      <AddRecipeModal
        isOpen={isAddRecipeOpen}
        onClose={() => setIsAddRecipeOpen(false)}
        onRecipeCreated={handleRecipeCreated}
      />
    </div>
  );
};

export default Recipes;
