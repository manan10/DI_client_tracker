import React, { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { BookOpen, Clapperboard, UtensilsCrossed } from "lucide-react";
import Logo from "../../assets/logo_nobrand.png";

const LAUNCH_EVENT = "dalal-launch-app";
const launchedThisSession = new Set();

export const triggerAppLaunch = (app) => {
  window.dispatchEvent(new CustomEvent(LAUNCH_EVENT, { detail: app }));
};

const preloadAppTarget = (appId) => {
  switch (appId) {
    case "CLIENT_TRACKER":
      return Promise.all([
        import("../../apps/client-tracker/layouts/ClientTrackerLayout"),
        import("../../apps/client-tracker/pages/Home")
      ]);
    case "EXPENSE_TRACKER":
      return import("../../apps/expense-tracker/pages/ExpenseDashboard");
    case "SHOW_RATER":
      return import("../../apps/tv-ranker/pages/ShowRaterHome");
    case "SOUS_CHEF":
      return import("../../apps/sous-chef/pages/Recipes");
    case "BOOK_TRACKER":
      return import("../../apps/book-tracker/pages/Calendar");
    case "APP_PICKER":
      return import("../pages/AppPicker");
    case "LOGOUT":
      return import("../pages/Auth");
    default:
      return Promise.resolve();
  }
};

const APP_SPLASH_THEMES = {
  CLIENT_TRACKER: {
    bg: "bg-sky-100 dark:bg-[#0F253A] text-sky-950 dark:text-white",
    eyebrowColor: "text-sky-800/75 dark:text-sky-300/80",
    barTrack: "bg-sky-200 dark:bg-sky-900/70",
    barFill: "bg-sky-600 dark:bg-sky-400",
    statusColor: "text-sky-900/75 dark:text-sky-200/80",
    eyebrow: "Mutual Fund & Client CRM",
    statusText: "Loading workspace..."
  },
  EXPENSE_TRACKER: {
    bg: "bg-emerald-100 dark:bg-[#10261F] text-emerald-950 dark:text-stone-50",
    eyebrowColor: "text-emerald-800/75 dark:text-[#68C19D]/80",
    barTrack: "bg-emerald-200 dark:bg-emerald-950/80",
    barFill: "bg-emerald-700 dark:bg-[#4EA885]",
    statusColor: "text-emerald-900/75 dark:text-stone-300",
    eyebrow: "Household & Daily Accounts",
    statusText: "Opening ledger..."
  },
  SOUS_CHEF: {
    bg: "bg-amber-100 dark:bg-[#22170C] text-amber-950 dark:text-amber-50",
    eyebrowColor: "text-amber-800/80 dark:text-amber-300/80",
    barTrack: "bg-amber-200 dark:bg-amber-950/80",
    barFill: "bg-amber-600 dark:bg-amber-400",
    statusColor: "text-amber-900/80 dark:text-amber-200/80",
    eyebrow: "शाही रसोई • Est. 2026",
    statusText: "Prepping kitchen vault..."
  },
  SHOW_RATER: {
    bg: "bg-pink-100 dark:bg-[#241221] text-pink-950 dark:text-white",
    eyebrowColor: "text-pink-800/75 dark:text-pink-300/80",
    barTrack: "bg-pink-200 dark:bg-pink-950/80",
    barFill: "bg-pink-600 dark:bg-pink-400",
    statusColor: "text-pink-900/80 dark:text-pink-200/80",
    eyebrow: "Screen Vault & Watchlist",
    statusText: "Cueing watchlist..."
  },
  BOOK_TRACKER: {
    bg: "bg-[#F5E6CC] dark:bg-[#241A14] text-[#3D151B] dark:text-[#FAF4E8]",
    eyebrowColor: "text-[#7C2D36]/80 dark:text-[#D9B675]/80",
    barTrack: "bg-[#E4CFA8] dark:bg-[#3A2A20]",
    barFill: "bg-[#7C2D36] dark:bg-[#D9B675]",
    statusColor: "text-[#5A2D24]/80 dark:text-[#E5D3B3]/80",
    eyebrow: "Reading Room & Almanac",
    statusText: "Opening reading room..."
  },
  APP_PICKER: {
    bg: "bg-[#FAF9F6] dark:bg-[#0B0C10] text-slate-900 dark:text-slate-100",
    eyebrowColor: "text-slate-500 dark:text-slate-400",
    barTrack: "bg-slate-200 dark:bg-slate-800",
    barFill: "bg-slate-900 dark:bg-slate-100",
    statusColor: "text-slate-500 dark:text-slate-400",
    eyebrow: "Internal Suite",
    statusText: "Opening App Picker...",
    targetSelector: "#app-picker-brand-logo"
  },
  LOGOUT: {
    bg: "bg-[#FAF9F6] dark:bg-[#0B0C10] text-slate-900 dark:text-slate-100",
    eyebrowColor: "text-slate-500 dark:text-slate-400",
    barTrack: "bg-slate-200 dark:bg-slate-800",
    barFill: "bg-slate-900 dark:bg-slate-100",
    statusColor: "text-slate-500 dark:text-slate-400",
    eyebrow: "Dalal Workspace",
    statusText: "Signing out securely...",
    targetSelector: "#auth-brand-logo"
  }
};

const renderAppEmblem = (app) => {
  switch (app.id) {
    case "CLIENT_TRACKER":
    case "APP_PICKER":
    case "LOGOUT":
      return (
        <img
          src={Logo}
          alt={app.title || "Dalal Investments"}
          className="h-20 sm:h-24 w-auto object-contain"
        />
      );
    case "EXPENSE_TRACKER":
      return (
        <div className="w-20 h-20 sm:w-22 sm:h-22 rounded-2xl bg-white/70 dark:bg-white/10 border border-emerald-300/70 dark:border-emerald-400/25 flex items-center justify-center shadow-sm">
          <svg viewBox="0 0 28 28" className="w-11 h-11" fill="none" aria-hidden="true">
            <rect
              x="4.5"
              y="3.5"
              width="19"
              height="21"
              rx="3"
              className="stroke-emerald-700 dark:stroke-[#68C19D]"
              strokeWidth="1.75"
            />
            <path
              d="M9 9.5H19M9 14H13.5"
              className="stroke-emerald-700/70 dark:stroke-[#68C19D]/70"
              strokeWidth="1.5"
              strokeLinecap="round"
            />
            <text
              x="14"
              y="20.5"
              textAnchor="middle"
              className="fill-emerald-700 dark:fill-[#68C19D]"
              fontSize="10"
              fontWeight="700"
              fontFamily="'IBM Plex Mono', monospace"
            >
              ₹
            </text>
          </svg>
        </div>
      );
    case "SOUS_CHEF":
      return (
        <div className="w-20 h-20 sm:w-22 sm:h-22 rounded-2xl bg-white/70 dark:bg-white/10 border border-amber-300/80 dark:border-amber-400/25 flex items-center justify-center shadow-sm text-amber-700 dark:text-amber-300">
          <UtensilsCrossed size={36} strokeWidth={1.8} />
        </div>
      );
    case "SHOW_RATER":
      return (
        <div className="w-20 h-20 sm:w-22 sm:h-22 rounded-2xl bg-white/75 dark:bg-[#161B22] border border-pink-300/80 dark:border-[#2C3545] flex items-center justify-center shadow-sm text-pink-600 dark:text-pink-400">
          <Clapperboard size={36} strokeWidth={2} />
        </div>
      );
    case "BOOK_TRACKER":
      return (
        <div className="w-20 h-20 sm:w-22 sm:h-22 rounded-2xl bg-white/70 dark:bg-[#2A1F18] border border-[#D4BC94] dark:border-[#D9B675]/40 flex items-center justify-center shadow-sm text-[#7C2D36] dark:text-[#D9B675]">
          <BookOpen size={36} strokeWidth={1.85} />
        </div>
      );
    default:
      return null;
  }
};

const renderAppWordmark = (app) => {
  switch (app.id) {
    case "CLIENT_TRACKER":
      return (
        <div className="flex flex-wrap items-center justify-center gap-3 leading-none select-none">
          <span className="font-serif font-bold text-3xl sm:text-5xl text-sky-950 dark:text-white tracking-tight">
            Dalal Investments
          </span>
          <span className="relative inline-flex items-center px-3.5 py-1.5 rounded-r-lg rounded-tl-lg bg-sky-600 text-white font-bold text-sm sm:text-lg tracking-wide shadow-sm">
            Co-Pilot
            <span className="absolute -bottom-1.5 left-0 w-0 h-0 border-t-[6px] border-t-sky-800 border-r-[6px] border-r-transparent" />
          </span>
        </div>
      );

    case "APP_PICKER":
    case "LOGOUT":
      return (
        <span className="font-serif font-bold text-3xl sm:text-5xl text-slate-900 dark:text-white tracking-tight select-none">
          Dalal Investments
        </span>
      );

    case "EXPENSE_TRACKER":
      return (
        <div
          style={{ fontFamily: "'Lora', Georgia, serif" }}
          className="flex items-baseline justify-center text-4xl sm:text-6xl font-bold tracking-tight leading-none select-none"
        >
          <span className="text-emerald-950 dark:text-stone-50 inline-flex items-baseline">
            <span>Kha</span>
            <span
              style={{ fontFamily: "'IBM Plex Mono', monospace" }}
              className="font-bold text-3xl sm:text-5xl text-emerald-700 dark:text-[#68C19D] mx-[2px]"
            >
              ₹
            </span>
            <span>cha</span>
          </span>
          <span className="ml-2.5 text-emerald-700 dark:text-[#68C19D]">Paani</span>
        </div>
      );

    case "SOUS_CHEF":
      return (
        <div className="flex items-center justify-center gap-2.5 leading-none select-none">
          <span className="text-3xl sm:text-5xl font-sans font-black tracking-[0.14em] uppercase text-amber-950 dark:bg-gradient-to-r dark:from-amber-100 dark:via-amber-300 dark:to-amber-500 dark:bg-clip-text dark:text-transparent">
            SOUS CHEF
          </span>
          <span className="text-amber-600 dark:text-amber-400 text-xl sm:text-2xl">✦</span>
        </div>
      );

    case "SHOW_RATER":
      return (
        <div className="flex items-center justify-center gap-3 leading-none select-none">
          <div
            style={{ fontFamily: "'Bungee', sans-serif" }}
            className="flex items-baseline text-3xl sm:text-5xl font-normal tracking-[0.02em]"
          >
            <span className="text-pink-950 dark:text-white">plot</span>
            <span className="text-pink-600 dark:text-pink-400">twist</span>
          </div>
          <div className="flex items-center gap-1.5 pb-1">
            <span className="w-2.5 h-2.5 rounded-full bg-pink-500" />
            <span className="w-2.5 h-2.5 rounded-full bg-amber-400" />
            <span className="w-2.5 h-2.5 rounded-full bg-fuchsia-400" />
          </div>
        </div>
      );

    case "BOOK_TRACKER":
      return (
        <div
          style={{ fontFamily: "'Cormorant Garamond', Georgia, serif" }}
          className="inline-flex items-baseline text-4xl sm:text-6xl leading-none tracking-[-0.02em] select-none"
        >
          <span className="font-bold text-[#3D151B] dark:text-[#FAF4E8]">Bookmark</span>
          <span className="inline-flex items-baseline mx-[1px]">
            <svg
              viewBox="0 0 16 24"
              className="w-[15px] sm:w-[20px] h-[22px] sm:h-[30px] self-start mt-[4px] -rotate-6 origin-top overflow-visible shrink-0"
              fill="none"
              aria-hidden="true"
            >
              <path
                d="M2.5 2H10.5L13.5 5V21.5L8 17.2L2.5 21.5V2Z"
                className="fill-[#7C2D36] dark:fill-[#F5E6CC]"
              />
              <path
                d="M4.5 4.2H9.6L11.5 6.1V17.4L8 14.8L4.5 17.4V4.2Z"
                className="stroke-[#F5E6CC]/75 dark:stroke-[#8C6D46]/65"
                strokeWidth="1"
              />
            </svg>
            <span className="italic font-semibold text-[#7C2D36] dark:text-[#F5E6CC] ml-[1px]">
              d
            </span>
          </span>
        </div>
      );

    default:
      return (
        <h2 className="text-3xl sm:text-5xl font-extrabold tracking-tight leading-[1.08]">
          {app.title}
        </h2>
      );
  }
};

const AppLaunchSplash = () => {
  const navigate = useNavigate();
  const [app, setApp] = useState(null);
  const [entered, setEntered] = useState(false);
  const [exiting, setExiting] = useState(false);
  const [isFastSwitch, setIsFastSwitch] = useState(false);
  const [progress, setProgress] = useState(14);
  const [target, setTarget] = useState({ x: 88, y: 34 });
  const timersRef = useRef([]);

  const clearAllTimers = () => {
    timersRef.current.forEach(clearTimeout);
    timersRef.current = [];
  };

  useEffect(() => {
    const onLaunch = (e) => {
      const nextApp = e.detail;
      if (!nextApp) return;

      const alreadyVisited = launchedThisSession.has(nextApp.id);
      const fast = alreadyVisited && nextApp.id !== "LOGOUT";

      if (nextApp.id === "LOGOUT") {
        launchedThisSession.clear();
      } else {
        launchedThisSession.add(nextApp.id);
      }

      const holdMs = fast ? 320 : 850;
      const collapseMs = fast ? 480 : 580;

      clearAllTimers();
      setApp(nextApp);
      setIsFastSwitch(fast);
      setEntered(false);
      setExiting(false);
      setProgress(fast ? 45 : 14);
      setTarget({
        x: Math.round(window.innerWidth / 2),
        y: Math.round(window.innerHeight / 2)
      });

      const preload = preloadAppTarget(nextApp.id);

      requestAnimationFrame(() => {
        setEntered(true);
      });

      const t1 = setTimeout(() => setProgress(fast ? 100 : 68), fast ? 80 : 140);
      const t2 = setTimeout(() => setProgress(100), fast ? 160 : 460);

      const tNav = setTimeout(async () => {
        try {
          await preload;
        } catch {
          // Proceed even if preload fails
        }

        if (typeof nextApp.onBeforeNavigate === "function") {
          nextApp.onBeforeNavigate();
        }

        // Navigate underneath the opaque splash so the destination screen mounts
        navigate(nextApp.path, nextApp.replace ? { replace: true } : undefined);

        const theme = APP_SPLASH_THEMES[nextApp.id] || APP_SPLASH_THEMES.CLIENT_TRACKER;
        const selector = theme.targetSelector || "#app-navbar-brand-emblem";

        // Wait two frames for destination view to render, then measure its emblem & collapse into it
        requestAnimationFrame(() => {
          requestAnimationFrame(() => {
            const emblem = document.querySelector(selector);
            if (emblem) {
              const rect = emblem.getBoundingClientRect();
              if (rect.width > 0) {
                setTarget({
                  x: Math.round(rect.left + rect.width / 2),
                  y: Math.round(rect.top + rect.height / 2)
                });
              }
            }
            requestAnimationFrame(() => {
              setExiting(true);
            });
          });
        });

        const tDone = setTimeout(() => {
          setApp(null);
          setExiting(false);
          setEntered(false);
        }, collapseMs + 40);

        timersRef.current.push(tDone);
      }, holdMs);

      timersRef.current.push(t1, t2, tNav);
    };

    window.addEventListener(LAUNCH_EVENT, onLaunch);
    return () => {
      window.removeEventListener(LAUNCH_EVENT, onLaunch);
      clearAllTimers();
    };
  }, [navigate]);

  if (!app) return null;

  const splashTheme = APP_SPLASH_THEMES[app.id] || APP_SPLASH_THEMES.CLIENT_TRACKER;
  const collapseMs = isFastSwitch ? 480 : 580;
  const fadeDelayMs = isFastSwitch ? 300 : 380;

  return (
    <div
      aria-live="polite"
      className={`fixed inset-0 z-50 overflow-hidden select-none ${splashTheme.bg} ${
        exiting ? "pointer-events-none" : ""
      }`}
      style={{
        clipPath: exiting
          ? `circle(20px at ${target.x}px ${target.y}px)`
          : `circle(160vmax at ${target.x}px ${target.y}px)`,
        opacity: exiting ? 0 : entered ? 1 : 0,
        transition: exiting
          ? `clip-path ${collapseMs}ms cubic-bezier(0.32, 0.72, 0, 1), opacity 200ms ease-out ${fadeDelayMs}ms`
          : "opacity 160ms ease-out",
        willChange: "clip-path, opacity"
      }}
    >
      <div
        className="w-full h-full flex flex-col items-center justify-center px-6"
        style={{
          transformOrigin: `${target.x}px ${target.y}px`,
          transform: exiting
            ? "scale(0.24)"
            : entered
            ? "scale(1) translateY(0)"
            : "scale(0.94) translateY(8px)",
          transition: exiting
            ? `transform ${collapseMs}ms cubic-bezier(0.32, 0.72, 0, 1)`
            : "transform 280ms cubic-bezier(0.22, 1, 0.36, 1)",
          willChange: "transform"
        }}
      >
        <div className="w-full max-w-2xl flex flex-col items-center text-center">
          {/* App Emblem */}
          {renderAppEmblem(app)}

          {/* App Navbar Wordmark */}
          <div className="mt-6">{renderAppWordmark(app)}</div>

          <span
            className={`mt-3 font-mono text-[11px] sm:text-xs font-semibold uppercase tracking-[0.26em] ${splashTheme.eyebrowColor}`}
          >
            {splashTheme.eyebrow}
          </span>

          {/* Progress Bar */}
          <div className="mt-8 flex flex-col items-center gap-3.5 w-full max-w-xs">
            <div className={`w-full h-1.5 rounded-full overflow-hidden ${splashTheme.barTrack}`}>
              <div
                className={`h-full rounded-full transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${splashTheme.barFill}`}
                style={{ width: `${progress}%` }}
              />
            </div>

            <p className={`font-mono text-[11px] font-medium tracking-wider ${splashTheme.statusColor}`}>
              {splashTheme.statusText}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AppLaunchSplash;
