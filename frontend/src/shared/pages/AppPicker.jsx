// src/pages/AppPicker.jsx
import React, { useMemo, useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  LogOut,
  Users,
  ReceiptIndianRupee,
  Sun,
  Moon,
  Clapperboard,
  Settings,
  UtensilsCrossed,
  Globe,
  BookOpen,
  ArrowUpRight,
} from "lucide-react";
import { useAuth } from "../hooks/useAuth";
import Logo from "../../assets/logo_nobrand.png";
import { triggerAppLaunch } from "../components/AppLaunchSplash";

const allApps = [
  {
    id: "CLIENT_TRACKER",
    title: "Dalal Investments Co-Pilot",
    shortTitle: "Co-Pilot",
    subtitle: "Mutual Fund & Client CRM",
    category: "Business",
    description:
      "Manage your mutual fund clients, track portfolios, handle daily tasks, and sync transactions.",
    features: ["Folios", "Submissions", "Registry"],
    path: "/dashboard",
    icon: Users,
    badge: "Business App",
    theme: {
      cardBg:
        "bg-[#FCFBF8] dark:bg-[#1E232D] dark:shadow-[0_10px_28px_rgba(0,0,0,0.4)]",
      primary: "bg-sky-600 dark:bg-sky-400",
      text: "text-sky-700 dark:text-sky-300",
      descText: "text-stone-600 dark:text-slate-300",
      indexText: "text-stone-400 dark:text-slate-500",
      accentBg:
        "bg-white dark:bg-[#262C38] text-sky-700 dark:text-sky-300 border border-stone-200/90 dark:border-white/10 shadow-xs",
      iconTile:
        "bg-gradient-to-br from-sky-500 to-sky-700 text-white ring-1 ring-inset ring-white/25 shadow-[0_8px_20px_-6px_rgba(2,132,199,0.5)]",
      border:
        "border border-[#DDD6C8] dark:border-white/10 hover:border-sky-600/50 dark:hover:border-sky-400/50",
      cardHover:
        "hover:shadow-[0_18px_36px_-10px_rgba(24,24,27,0.14)] dark:hover:shadow-[0_18px_36px_-10px_rgba(0,0,0,0.55)]",
      arrowHover:
        "group-hover:bg-sky-600 group-hover:text-white group-hover:border-sky-600 dark:group-hover:bg-sky-400 dark:group-hover:text-slate-950 dark:group-hover:border-sky-400",
    },
  },
  {
    id: "EXPENSE_TRACKER",
    title: "Kha₹cha Paani",
    subtitle: "Household & Daily Accounts",
    category: "Household",
    description:
      "Cash reserves, active accounts, and monthly household spending in one editorial ledger.",
    features: ["Wallets", "Categories", "Ledger"],
    path: "/expenses",
    icon: ReceiptIndianRupee,
    badge: "Expense Tracker",
    theme: {
      cardBg:
        "bg-[#FCFBF8] dark:bg-[#1E232D] dark:shadow-[0_10px_28px_rgba(0,0,0,0.4)]",
      primary: "bg-emerald-700 dark:bg-[#4EA885]",
      text: "text-emerald-800 dark:text-[#68C19D]",
      descText: "text-stone-600 dark:text-stone-300",
      indexText: "text-stone-400 dark:text-slate-500",
      accentBg:
        "bg-white dark:bg-[#262C38] text-emerald-800 dark:text-[#68C19D] border border-stone-200/90 dark:border-white/10 shadow-xs",
      iconTile:
        "bg-gradient-to-br from-emerald-600 to-emerald-800 text-white ring-1 ring-inset ring-white/25 shadow-[0_8px_20px_-6px_rgba(4,120,87,0.5)]",
      border:
        "border border-[#DDD6C8] dark:border-white/10 hover:border-emerald-700/50 dark:hover:border-[#4EA885]/50",
      cardHover:
        "hover:shadow-[0_18px_36px_-10px_rgba(24,24,27,0.14)] dark:hover:shadow-[0_18px_36px_-10px_rgba(0,0,0,0.55)]",
      arrowHover:
        "group-hover:bg-emerald-700 group-hover:text-white group-hover:border-emerald-700 dark:group-hover:bg-[#4EA885] dark:group-hover:text-[#121315] dark:group-hover:border-[#4EA885]",
    },
  },
  {
    id: "SHOW_RATER",
    title: "plot twist",
    subtitle: "Screen Vault",
    category: "Cinema",
    description:
      "Rate movies and TV shows, rank your favorites, and keep a clean personal watchlist.",
    features: ["Ratings", "Watchlists", "Timeline"],
    path: "/tv-rater",
    icon: Clapperboard,
    badge: "Cinema Vault",
    theme: {
      cardBg:
        "bg-[#FCFBF8] dark:bg-[#1E232D] dark:shadow-[0_10px_28px_rgba(0,0,0,0.4)]",
      primary: "bg-pink-600 dark:bg-pink-400",
      text: "text-pink-700 dark:text-pink-400",
      descText: "text-stone-600 dark:text-stone-300",
      indexText: "text-stone-400 dark:text-slate-500",
      accentBg:
        "bg-white dark:bg-[#262C38] text-pink-600 dark:text-pink-400 border border-stone-200/90 dark:border-white/10 shadow-xs",
      iconTile:
        "bg-gradient-to-br from-pink-500 to-rose-600 text-white ring-1 ring-inset ring-white/25 shadow-[0_8px_20px_-6px_rgba(219,39,119,0.45)]",
      border:
        "border border-[#DDD6C8] dark:border-white/10 hover:border-pink-600/45 dark:hover:border-pink-400/50",
      cardHover:
        "hover:shadow-[0_18px_36px_-10px_rgba(24,24,27,0.14)] dark:hover:shadow-[0_18px_36px_-10px_rgba(0,0,0,0.55)]",
      arrowHover:
        "group-hover:bg-pink-600 group-hover:text-white group-hover:border-pink-600 dark:group-hover:bg-pink-500 dark:group-hover:text-white dark:group-hover:border-pink-500",
    },
  },
  {
    id: "SOUS_CHEF",
    title: "Sous Chef",
    subtitle: "Culinary & Recipe Vault",
    category: "Kitchen",
    description:
      "Curate family recipes, scale portions dynamically, match pantry items, and cook hands-free.",
    features: ["Smart Suggester", "Portion Scaler", "Cook Mode"],
    path: "/sous-chef/recipes",
    icon: UtensilsCrossed,
    badge: "Culinary App",
    theme: {
      cardBg:
        "bg-[#FCFBF8] dark:bg-[#1E232D] dark:shadow-[0_10px_28px_rgba(0,0,0,0.4)]",
      primary: "bg-amber-600 dark:bg-amber-400",
      text: "text-amber-700 dark:text-amber-300",
      descText: "text-stone-600 dark:text-amber-100/75",
      indexText: "text-stone-400 dark:text-slate-500",
      accentBg:
        "bg-white dark:bg-[#262C38] text-amber-700 dark:text-amber-300 border border-stone-200/90 dark:border-white/10 shadow-xs",
      iconTile:
        "bg-gradient-to-br from-amber-500 to-amber-700 text-white ring-1 ring-inset ring-white/25 shadow-[0_8px_20px_-6px_rgba(217,119,6,0.45)]",
      border:
        "border border-[#DDD6C8] dark:border-white/10 hover:border-amber-600/50 dark:hover:border-amber-400/50",
      cardHover:
        "hover:shadow-[0_18px_36px_-10px_rgba(24,24,27,0.14)] dark:hover:shadow-[0_18px_36px_-10px_rgba(0,0,0,0.55)]",
      arrowHover:
        "group-hover:bg-amber-600 group-hover:text-white group-hover:border-amber-600 dark:group-hover:bg-amber-400 dark:group-hover:text-slate-950 dark:group-hover:border-amber-400",
    },
  },
  {
    id: "BOOK_TRACKER",
    title: "Bookmark’d",
    subtitle: "Reading Room & Almanac",
    category: "Library",
    description:
      "Lock in your daily reading streak, track progress across volumes, and curate your enchanted personal library.",
    features: ["Almanac", "Vault", "Stats"],
    path: "/book-tracker/calendar",
    icon: BookOpen,
    badge: "Reading App",
    theme: {
      cardBg:
        "bg-[#FCFBF8] dark:bg-[#1E232D] dark:shadow-[0_10px_28px_rgba(0,0,0,0.4)]",
      primary: "bg-[#7C2D36] dark:bg-[#E88B95]",
      text: "text-[#7C2D36] dark:text-[#E88B95]",
      descText: "text-[#5C5146] dark:text-[#C8BCA9]",
      indexText: "text-stone-400 dark:text-slate-500",
      accentBg:
        "bg-white dark:bg-[#262C38] text-[#7C2D36] dark:text-[#E88B95] border border-stone-200/90 dark:border-white/10 shadow-xs",
      iconTile:
        "bg-gradient-to-br from-[#8A333D] to-[#5E1F27] text-[#FAF4E8] ring-1 ring-inset ring-white/20 shadow-[0_8px_20px_-6px_rgba(124,45,54,0.5)]",
      border:
        "border border-[#DDD6C8] dark:border-white/10 hover:border-[#7C2D36]/50 dark:hover:border-[#E88B95]/50",
      cardHover:
        "hover:shadow-[0_18px_36px_-10px_rgba(24,24,27,0.14)] dark:hover:shadow-[0_18px_36px_-10px_rgba(0,0,0,0.55)]",
      arrowHover:
        "group-hover:bg-[#7C2D36] group-hover:text-[#FAF6EC] group-hover:border-[#7C2D36] dark:group-hover:bg-[#E88B95] dark:group-hover:text-zinc-950 dark:group-hover:border-[#E88B95]",
    },
  },
];

const AppPicker = () => {
  const navigate = useNavigate();
  const { logout, user } = useAuth();
  const [activeId, setActiveId] = useState(null);

  const handleLogout = () => {
    triggerAppLaunch({
      id: "LOGOUT",
      title: "Dalal Investments",
      path: "/login",
      replace: true,
      onBeforeNavigate: logout
    });
  };

  const handleLaunchApp = (app) => {
    if (app.id === "PUBLIC_SITE") {
      navigate(app.path);
      return;
    }

    triggerAppLaunch(app);
  };

  const [isDark, setIsDark] = useState(() => {
    return (
      localStorage.theme === "dark" ||
      localStorage.getItem("app-theme") === "dark" ||
      (!("theme" in localStorage) &&
        !("app-theme" in localStorage) &&
        window.matchMedia("(prefers-color-scheme: dark)").matches)
    );
  });

  useEffect(() => {
    const root = window.document.documentElement;
    if (isDark) {
      root.classList.add("dark");
      localStorage.setItem("theme", "dark");
      localStorage.setItem("app-theme", "dark");
    } else {
      root.classList.remove("dark");
      localStorage.setItem("theme", "light");
      localStorage.setItem("app-theme", "light");
    }
  }, [isDark]);

  const toggleTheme = () => setIsDark((prev) => !prev);

  useEffect(() => {
    const fonts = [
      {
        id: "dalal-copilot-sora-font",
        href: "https://fonts.googleapis.com/css2?family=Sora:wght@500;600;700;800&display=swap",
      },
      {
        id: "plottwist-locked-fonts",
        href: "https://fonts.googleapis.com/css2?family=Bungee&family=Space+Grotesk:wght@600;700&family=Space+Mono:wght@400;700&display=swap",
      },
      {
        id: "kharcha-paani-sage-fonts",
        href: "https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@500;600;700&family=Lora:wght@600;700&family=Nunito+Sans:wght@400;500;600;700&display=swap",
      },
      {
        id: "sous-chef-culinary-fonts",
        href: "https://fonts.googleapis.com/css2?family=Playfair+Display:wght@700;800&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap",
      },
      {
        id: "bookmarkd-locked-fonts",
        href: "https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,500;0,600;0,700;1,500;1,600;1,700&family=Fira+Code:wght@500;600;700&family=Spectral:ital,wght@0,600;0,700;1,600;1,700&family=Work+Sans:wght@400;500;600;700&display=swap",
      },
    ];

    fonts.forEach(({ id, href }) => {
      const existing = document.getElementById(id);
      if (!existing) {
        const link = document.createElement("link");
        link.id = id;
        link.rel = "stylesheet";
        link.href = href;
        document.head.appendChild(link);
      } else if (existing.href !== href) {
        existing.href = href;
      }
    });
  }, []);

  const authorizedApps = useMemo(() => {
    const userPermissions = user?.allowedApps || [];
    return allApps.filter((app) => userPermissions.includes(app.id));
  }, [user]);

  const firstName = useMemo(() => {
    if (!user?.name) return "User";
    return user.name.trim().split(" ")[0];
  }, [user]);

  const publicDestination = useMemo(
    () => ({
      id: "PUBLIC_SITE",
      title: "DI Client Portal",
      shortTitle: "DI Client Portal",
      subtitle: "Client-Facing Advisory Portal",
      category: "External",
      isExternal: true,
      path: "/workspace?to=/",
      icon: Globe,
      theme: {
        iconTile:
          "bg-gradient-to-br from-slate-700 to-slate-900 text-amber-200 ring-1 ring-inset ring-amber-400/30 shadow-[0_8px_20px_-6px_rgba(15,23,42,0.45)]",
      },
    }),
    []
  );

  const destinations = useMemo(
    () => [...authorizedApps, publicDestination],
    [authorizedApps, publicDestination]
  );

  const hoveredApp = useMemo(() => {
    if (!activeId) return null;
    return destinations.find((app) => app.id === activeId) || null;
  }, [activeId, destinations]);

  const greeting = useMemo(() => {
    const hour = new Date().getHours();
    if (hour < 12) return "Good morning";
    if (hour < 17) return "Good afternoon";
    return "Good evening";
  }, []);

  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 30000);
    return () => clearInterval(timer);
  }, []);

  const formattedDate = useMemo(() => {
    return now.toLocaleDateString("en-IN", {
      weekday: "long",
      month: "long",
      day: "numeric",
      year: "numeric",
    });
  }, [now]);

  const formattedTime = useMemo(() => {
    return now.toLocaleTimeString("en-IN", {
      hour: "numeric",
      minute: "2-digit",
    });
  }, [now]);

  return (
    <div className="fixed inset-0 h-dvh w-full bg-[#F7F4ED] dark:bg-[#171B24] text-slate-900 dark:text-slate-100 grid grid-cols-1 grid-rows-[44fr_56fr] lg:grid-rows-1 lg:grid-cols-12 font-serif overflow-hidden overscroll-none selection:bg-emerald-800 selection:text-white transition-colors duration-300">
      {/* --- LEFT FOLIO PANEL (Full-bleed Obsidian Brand & Live Session) --- */}
      <aside className="relative lg:col-span-4 bg-gradient-to-br from-[#141923] via-[#181E2B] to-[#11151E] text-[#FAF6EC] px-5 pt-13 pb-4 sm:px-8 sm:py-8 lg:p-10 flex flex-col justify-between border-b lg:border-b-0 lg:border-r border-amber-500/20 shrink-0 overflow-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-20 -left-20 w-72 h-72 rounded-full bg-amber-500/[0.11] blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 -right-24 w-72 h-72 rounded-full bg-emerald-500/[0.08] blur-3xl"
        />

        {/* Mobile Top-Right Controls */}
        <div className="lg:hidden absolute top-3.5 right-3.5 z-30 flex items-center gap-0.5 h-8 px-1 rounded-lg bg-white/[0.08] border border-white/15">
          <button
            type="button"
            onClick={() => navigate("/settings")}
            className="w-7 h-7 flex items-center justify-center rounded-md text-slate-300 hover:bg-white/10 transition-colors cursor-pointer outline-none"
            title="Settings"
            aria-label="Settings"
          >
            <Settings size={14} />
          </button>
          <button
            type="button"
            onClick={toggleTheme}
            className="w-7 h-7 flex items-center justify-center rounded-md text-slate-300 hover:bg-white/10 transition-colors cursor-pointer outline-none"
            aria-label="Toggle Theme"
            title="Toggle Theme"
          >
            {isDark ? (
              <Sun size={14} className="text-amber-400" />
            ) : (
              <Moon size={14} className="text-emerald-300" />
            )}
          </button>
          <button
            type="button"
            onClick={handleLogout}
            className="w-7 h-7 flex items-center justify-center rounded-md text-rose-300 hover:bg-rose-500/20 transition-colors cursor-pointer outline-none"
            title="Sign Out"
            aria-label="Sign Out"
          >
            <LogOut size={14} />
          </button>
        </div>

        {/* Centered Prominent Branding (Logo on top, Name & Subtitle below) */}
        <div className="relative z-10 flex-1 flex flex-col items-center justify-center text-center py-2 sm:py-4">
          <img
            id="app-picker-brand-logo"
            src={Logo}
            alt="Dalal Investments"
            className="h-14 sm:h-18 lg:h-24 w-auto object-contain mb-2.5 sm:mb-4 select-none drop-shadow-[0_8px_24px_rgba(245,158,11,0.25)]"
          />
          <h1 className="font-serif font-semibold text-xl sm:text-2xl xl:text-[30px] tracking-[0.18em] uppercase text-[#FAF6EC] leading-tight pl-[0.18em]">
            Dalal Investments
          </h1>
          <div className="flex items-center gap-3 mt-2 sm:mt-2.5">
            <span className="h-px w-8 sm:w-10 bg-gradient-to-r from-transparent to-amber-400/80" />
            <span className="font-mono text-[10px] sm:text-[10.5px] font-bold uppercase tracking-[0.28em] text-amber-300/90 pl-[0.28em]">
              Internal Suite
            </span>
            <span className="h-px w-8 sm:w-10 bg-gradient-to-l from-transparent to-amber-400/80" />
          </div>
        </div>

        {/* Bottom: Greeting & Live Clock */}
        <div className="relative z-10 pt-3 lg:pt-5 border-t border-white/10 flex items-end justify-between gap-3">
          <div className="min-w-0 text-left">
            <h2 className="text-base sm:text-xl lg:text-2xl font-serif font-medium tracking-tight text-white leading-snug truncate">
              {greeting}, {firstName}
            </h2>
            <p className="font-sans text-[11px] sm:text-xs text-slate-300/75 mt-0.5 truncate">
              {hoveredApp
                ? `${hoveredApp.title} — ${hoveredApp.subtitle}`
                : "Select a workspace to open"}
            </p>
          </div>

          <div className="text-right shrink-0">
            <div className="font-mono text-sm sm:text-lg lg:text-xl font-bold tracking-tight text-amber-200 leading-none">
              {formattedTime}
            </div>
            <div className="font-sans text-[10px] sm:text-[11px] text-slate-400 mt-1">
              {formattedDate}
            </div>
          </div>
        </div>
      </aside>

      {/* --- RIGHT STAGE (Controls + Sculpted Icons) --- */}
      <section className="relative lg:col-span-8 flex flex-col justify-between min-h-0 p-3 sm:p-6 lg:p-10 overflow-hidden">
        {/* Desktop Top-Right Controls */}
        <div className="hidden lg:flex items-center justify-between gap-4 shrink-0">
          <span className="font-mono text-[10.5px] font-bold uppercase tracking-[0.22em] text-stone-400 dark:text-slate-500">
            Workspaces · {authorizedApps.length} Available
          </span>

          <div className="h-9 px-1 flex items-center gap-0.5 rounded-lg bg-white/85 dark:bg-white/[0.05] border border-stone-300/70 dark:border-white/10">
            <button
              type="button"
              onClick={() => navigate("/settings")}
              className="w-7 h-7 flex items-center justify-center rounded-md text-slate-600 dark:text-slate-300 hover:bg-stone-100 dark:hover:bg-white/10 transition-colors cursor-pointer outline-none"
              title="Settings"
              aria-label="Settings"
            >
              <Settings size={14} />
            </button>

            <button
              type="button"
              onClick={toggleTheme}
              className="w-7 h-7 flex items-center justify-center rounded-md text-slate-600 dark:text-slate-300 hover:bg-stone-100 dark:hover:bg-white/10 transition-colors cursor-pointer outline-none"
              aria-label="Toggle Theme"
              title="Toggle Theme"
            >
              {isDark ? (
                <Sun size={14} className="text-amber-400" />
              ) : (
                <Moon size={14} className="text-emerald-700" />
              )}
            </button>

            <span className="w-px h-4 bg-stone-200 dark:bg-white/10 mx-0.5" />

            <button
              type="button"
              onClick={handleLogout}
              className="h-7 px-2.5 flex items-center justify-center gap-1.5 rounded-md text-rose-700 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-500/10 transition-colors cursor-pointer outline-none"
              title="Sign Out"
              aria-label="Sign Out"
            >
              <LogOut size={14} />
              <span className="font-sans text-xs font-semibold">
                Sign Out
              </span>
            </button>
          </div>
        </div>

        {/* Center Stage: Empty or Icons */}
        <main className="flex-1 flex flex-col items-center justify-center min-h-0 w-full py-2">
          {authorizedApps.length === 0 ? (
            <div className="p-8 text-center bg-white dark:bg-slate-900 border border-stone-200 dark:border-white/15 rounded-xl shadow-sm max-w-md mx-auto">
              <p className="text-base font-serif font-semibold text-slate-800 dark:text-slate-200">
                No Assigned Applications
              </p>
              <p className="font-sans text-xs sm:text-sm text-slate-600 dark:text-slate-300 mt-1.5 leading-relaxed">
                Please contact an administrator to grant access permissions for your profile.
              </p>
            </div>
          ) : (
            <div className="w-full max-w-4xl mx-auto flex flex-wrap items-start justify-center gap-x-3 gap-y-3.5 sm:gap-x-8 lg:gap-x-9 xl:gap-x-10 sm:gap-y-8">
              {destinations.map((app) => (
                <button
                  key={`icon-${app.id}`}
                  type="button"
                  onMouseEnter={() => setActiveId(app.id)}
                  onMouseLeave={() => setActiveId(null)}
                  onClick={() => handleLaunchApp(app)}
                  className="group flex flex-col items-center text-center w-[88px] sm:w-26 cursor-pointer outline-none"
                >
                  <div
                    className={`relative w-13 h-13 sm:w-18 sm:h-18 rounded-2xl flex items-center justify-center group-hover:scale-105 group-hover:-translate-y-1.5 group-active:scale-95 transition-all duration-200 ${app.theme.iconTile}`}
                  >
                    <app.icon size={24} strokeWidth={1.9} />
                    {app.isExternal && (
                      <span
                        aria-hidden="true"
                        className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-amber-300 text-slate-950 border-2 border-[#F7F4ED] dark:border-[#171B24] flex items-center justify-center shadow-xs"
                      >
                        <ArrowUpRight size={11} strokeWidth={2.8} />
                      </span>
                    )}
                  </div>
                  <span className="mt-1.5 sm:mt-2.5 font-sans text-[11.5px] sm:text-[13px] font-semibold text-slate-800 dark:text-slate-100 leading-tight whitespace-nowrap">
                    {app.shortTitle || app.title}
                  </span>
                  <span className="mt-0.5 font-mono text-[9px] uppercase tracking-wider text-stone-500 dark:text-slate-400">
                    {app.category}
                  </span>
                </button>
              ))}
            </div>
          )}
        </main>

        {/* Subtle Desktop Footer inside Right Stage */}
        <div className="hidden lg:flex items-center justify-between text-[10px] font-mono uppercase tracking-[0.18em] text-stone-400 dark:text-slate-500 shrink-0">
          <span>{user?.email || firstName}</span>
          <span>Dalal Investments · Private Portal</span>
        </div>
      </section>
    </div>
  );
};

export default AppPicker;