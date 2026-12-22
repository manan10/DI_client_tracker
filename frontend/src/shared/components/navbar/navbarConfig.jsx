import React from "react";
import {
  Users,
  ReceiptIndianRupee,
  Clapperboard,
  UtensilsCrossed,
  BookOpen,
  HomeIcon,
  PieChart,
  History,
  Settings as SettingsIcon,
  Home,
  Grid,
  List,
  BarChart3,
  Calendar as CalendarIcon,
  Feather,
  Plus,
  Flame,
  ChevronDown,
  Moon,
  Sun,
  LayoutDashboard,
  ListTodo,
  Calculator,
  Globe,
} from "lucide-react";
import Logo from "../../../assets/logo_nobrand.png";

/**
 * Canonical workspace application registry used by the shared AppNavbar
 * workspace switcher dropdown.
 */
export const ALL_APPS = [
  {
    id: "CLIENT_TRACKER",
    title: "Distributor Portal",
    path: "/dashboard",
    icon: Users,
  },
  {
    id: "EXPENSE_TRACKER",
    title: "Kharcha Paani",
    path: "/expenses",
    icon: ReceiptIndianRupee,
  },
  {
    id: "SHOW_RATER",
    title: "Plot Twist",
    path: "/tv-rater",
    icon: Clapperboard,
  },
  {
    id: "SOUS_CHEF",
    title: "Sous Chef",
    path: "/sous-chef/recipes",
    icon: UtensilsCrossed,
  },
  {
    id: "BOOK_TRACKER",
    title: "Bookmark’d",
    path: "/book-tracker/calendar",
    icon: BookOpen,
  },
];

/**
 * Determines whether a given app ID matches the current router pathname.
 */
export const isAppRouteActive = (appId, pathname) => {
  switch (appId) {
    case "CLIENT_TRACKER":
      return (
        pathname.startsWith("/dashboard") ||
        pathname.startsWith("/directory") ||
        pathname.startsWith("/tasks") ||
        pathname.startsWith("/tools") ||
        pathname.startsWith("/accounts") ||
        pathname.startsWith("/client")
      );
    case "EXPENSE_TRACKER":
      return pathname.startsWith("/expenses");
    case "SHOW_RATER":
      return pathname.startsWith("/tv-rater") || pathname.startsWith("/shows");
    case "SOUS_CHEF":
      return pathname.startsWith("/sous-chef");
    case "BOOK_TRACKER":
      return pathname.startsWith("/book-tracker");
    default:
      return false;
  }
};

/**
 * Per-app visual & structural configs for AppNavbar.
 * Each entry preserves the exact styling, fonts, and brand lockup of its app.
 */
export const NAVBAR_CONFIGS = {
  CLIENT_TRACKER: {
    headerTag: "nav",
    homePath: "/dashboard",
    switcherLabel: "CRM Portal",
    initialsMode: "single",
    defaultInitials: "U",
    mobileMaxItems: 5,
    inlineStyleCss: `
      @import url('https://fonts.googleapis.com/css2?family=Sora:wght@400;500;600;700;800&display=swap');
      .navbar-sora,
      .navbar-sora *:not(.font-serif):not(.font-mono) {
        font-family: 'Sora', -apple-system, BlinkMacSystemFont, sans-serif;
      }
    `,
    getNavItems: (user) => [
      { name: "Home", path: "/dashboard", icon: LayoutDashboard },
      { name: "Clients", path: "/directory", icon: Users },
      { name: "Ops", path: "/tasks", icon: ListTodo },
      { name: "Tools", path: "/tools", icon: Calculator },
      ...(user?.isAdmin
        ? [{ name: "Accounts", path: "/accounts", icon: BarChart3 }]
        : []),
      { name: "Settings", path: "/client/settings", icon: SettingsIcon },
    ],
    classes: {
      header:
        "navbar-sora sticky top-0 z-40 w-full bg-white/95 dark:bg-[#212733]/95 backdrop-blur-xl border-b border-slate-200/90 dark:border-slate-700/90 text-slate-900 dark:text-slate-100 shadow-[0_2px_10px_-3px_rgba(15,23,42,0.05)] dark:shadow-[0_10px_28px_-8px_rgba(0,0,0,0.45)] transition-colors duration-300",
      horizonLine:
        "absolute bottom-0 left-0 right-0 h-[1.5px] bg-gradient-to-r from-transparent via-sky-500/45 dark:via-sky-400/40 to-transparent pointer-events-none",
      container:
        "w-full max-w-[1680px] mx-auto px-4 sm:px-6 lg:px-8 2xl:px-12",
      innerRow:
        "relative flex justify-between items-center h-16 sm:h-[68px] gap-2",
      leftGroup: "flex items-center gap-2.5 sm:gap-3 min-w-0",
      brandStack:
        "flex flex-col sm:flex-row sm:items-center sm:gap-2.5 items-start min-w-0",
      brandDivider:
        "hidden sm:inline text-slate-300 dark:text-slate-600 font-light select-none text-xs",
      switcherWrapper: "relative mt-0.5 sm:mt-0",
      switcherButton:
        "group/switcher inline-flex items-center gap-1 text-[11px] sm:text-xs font-semibold text-sky-600 dark:text-sky-400 sm:text-slate-600 sm:dark:text-slate-300 hover:text-slate-900 dark:hover:text-white leading-none px-1.5 py-0.5 -mx-1.5 rounded-md hover:bg-slate-100 dark:hover:bg-[#29303E] transition-all cursor-pointer outline-none",
      switcherChevronBase:
        "text-sky-500 sm:text-slate-400 group-hover/switcher:text-sky-600 dark:group-hover/switcher:text-sky-300 transition-transform duration-200",
      switcherChevronOpen: "rotate-180 text-sky-600 dark:text-sky-300",
      dropdownMenu:
        "absolute left-0 mt-2 w-56 rounded-xl bg-white dark:bg-[#212733] border border-slate-200 dark:border-slate-700 shadow-[0_14px_36px_-8px_rgba(15,23,42,0.16)] dark:shadow-[0_18px_42px_-8px_rgba(0,0,0,0.65)] p-1.5 z-50 animate-in fade-in zoom-in-95 duration-150",
      dropdownHeader:
        "px-2.5 py-1.5 text-[9px] font-mono font-bold tracking-wider uppercase text-slate-400 dark:text-slate-400 select-none",
      dropdownItemActive:
        "bg-sky-50 dark:bg-[#29303E] border-sky-200 dark:border-sky-400/40 text-sky-900 dark:text-white font-semibold",
      dropdownItemInactive:
        "border-transparent text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-50 dark:hover:bg-[#29303E]/70 font-normal",
      dropdownItemBase:
        "w-full flex items-center justify-between px-2.5 py-2 rounded-lg text-xs transition-colors cursor-pointer outline-none text-left border",
      dropdownIconActive: "text-sky-600 dark:text-sky-400",
      dropdownIconInactive: "text-slate-400 dark:text-slate-400",
      dropdownCheck: "text-sky-600 dark:text-sky-400 shrink-0 ml-1.5",
      centerRail:
        "hidden lg:flex absolute left-1/2 -translate-x-1/2 items-center gap-0.5 rounded-[4px] p-1 z-10 bg-slate-100/90 dark:bg-[#14171D] border border-slate-200/90 dark:border-slate-700/90",
      centerItemBase:
        "relative flex items-center gap-2 px-3.5 xl:px-4 py-1.5 rounded-[3px] text-xs tracking-tight transition-all outline-none select-none border",
      centerItemActive:
        "bg-white dark:bg-[#29303E] text-sky-700 dark:text-white border-slate-200/90 dark:border-sky-400/50 shadow-2xs font-semibold",
      centerItemInactive:
        "text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-white/60 dark:hover:bg-[#212733] border-transparent font-medium",
      centerIconActive: "text-sky-600 dark:text-sky-400",
      centerIconInactive: "text-slate-400 dark:text-slate-400",
      centerIconSize: 13.5,
      rightGroup: "flex items-center gap-2 sm:gap-3 shrink-0 z-20",
      utilityDock:
        "hidden sm:flex items-center p-0.5 rounded-lg bg-slate-100/90 dark:bg-[#14171D] border border-slate-200/90 dark:border-slate-700/90",
      utilityButton:
        "flex items-center justify-center w-8 h-8 rounded-md text-slate-600 dark:text-slate-300 hover:text-sky-600 dark:hover:text-sky-300 hover:bg-white dark:hover:bg-[#29303E] transition-all outline-none",
      utilityDivider: "w-px h-4 bg-slate-200 dark:bg-slate-700 mx-0.5",
      rightDivider: "hidden sm:block w-px h-6 bg-slate-200 dark:bg-slate-700 mx-0.5",
      profileGroup: "hidden sm:flex items-center gap-2",
      avatar:
        "w-8 h-8 rounded-full bg-sky-50 dark:bg-sky-500/20 text-sky-700 dark:text-sky-300 border border-sky-200 dark:border-sky-400/40 flex items-center justify-center font-bold text-xs select-none shadow-xs",
      logoutButton:
        "p-1.5 rounded-lg text-slate-500 dark:text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-500/15 transition-colors cursor-pointer outline-none",
      mobileBar:
        "navbar-sora lg:hidden fixed bottom-0 left-0 w-full z-40 pb-[env(safe-area-inset-bottom)] border-t border-stone-400/20 dark:border-white/10 bg-[#232730]/95 dark:bg-[#16181D]/95 backdrop-blur-2xl transition-all",
      mobileBarInner:
        "flex items-center justify-around h-16 px-3 max-w-md mx-auto",
      mobileItemLink:
        "relative flex flex-col items-center justify-center w-full h-full gap-1 outline-none select-none",
      mobileActiveIndicator:
        "absolute top-0 left-1/2 -translate-x-1/2 w-8 h-[2.5px] rounded-b-full bg-sky-500 shadow-[0_2px_8px_rgba(14,165,233,0.75)]",
      mobileIconActive: "text-sky-400",
      mobileIconInactive: "text-slate-400 hover:text-white",
      mobileIconSize: 19,
      mobileLabelActive: "font-medium text-white font-bold",
      mobileLabelInactive: "font-medium text-slate-400",
    },
    utilityHomeIcon: Home,
    utilityIconSize: 15,
    logoutIconSize: 15,
    extraUtilityLink: {
      to: "/",
      target: "_blank",
      rel: "noopener noreferrer",
      ariaLabel: "Open Public Website",
      title: "Open Public Website",
      icon: Globe,
    },
    renderThemeIcons: (isDark) =>
      isDark ? (
        <Sun size={15} strokeWidth={2.2} className="text-amber-400" />
      ) : (
        <Moon size={15} strokeWidth={2.2} className="text-sky-600" />
      ),
    hasMobileCompactControls: true,
    emblemLink: {
      to: "/dashboard",
      className: "group outline-none shrink-0",
      content: (
        <img
          src={Logo}
          alt="Dalal Investments Co-Pilot"
          className="h-8 sm:h-9 w-auto transition-transform duration-300 group-hover:scale-105 shrink-0"
        />
      ),
    },
    wordmarkLink: {
      to: "/dashboard",
      className: "group/brand flex flex-col text-left outline-none py-0.5 max-w-full",
      content: (
        <>
          <div className="flex items-center gap-2 leading-none select-none">
            <span className="font-serif font-bold text-[15px] sm:text-[17px] text-slate-900 dark:text-white tracking-tight truncate">
              Dalal Investments
            </span>
            <span className="relative inline-flex items-center px-2.5 py-1 rounded-r-md rounded-tl-md bg-gradient-to-r from-sky-600 to-sky-500 text-white font-bold text-[10px] sm:text-[11px] tracking-wide shadow-sm transition-transform duration-200 group-hover/brand:translate-x-0.5 shrink-0">
              Co-Pilot
              <span className="absolute -bottom-1 left-0 w-0 h-0 border-t-[4px] border-t-sky-800 border-r-[4px] border-r-transparent" />
            </span>
          </div>
          <span className="text-[10px] sm:text-[11px] font-medium text-slate-500 dark:text-slate-400 mt-1 leading-none">
            Internal portal
          </span>
        </>
      ),
    },
  },

  EXPENSE_TRACKER: {
    headerTag: "nav",
    homePath: "/expenses",
    switcherLabel: "Kharcha Paani",
    initialsMode: "single",
    defaultInitials: "U",
    fonts: {
      id: "kharcha-paani-sage-fonts",
      href: "https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@500;600;700&family=Lora:wght@600;700&family=Nunito+Sans:wght@400;500;600;700&display=swap",
      bodyStyle: { fontFamily: "'Nunito Sans', sans-serif" },
      avatarStyle: { fontFamily: "'Lora', serif" },
    },
    navItems: [
      { name: "Home", path: "/expenses", icon: HomeIcon },
      { name: "History", path: "/expenses/history", icon: History },
      { name: "Analytics", path: "/expenses/analytics", icon: PieChart },
      { name: "Settings", path: "/expenses/settings", icon: SettingsIcon },
    ],
    classes: {
      header:
        "sticky top-0 z-40 w-full bg-[#FAF9F6]/95 dark:bg-[#16181C]/95 backdrop-blur-xl border-b border-stone-200/90 dark:border-white/[0.08] text-stone-900 dark:text-stone-100 shadow-[0_1px_3px_rgba(28,25,23,0.04)] dark:shadow-[0_4px_20px_rgba(0,0,0,0.35)] transition-colors duration-200",
      horizonLine:
        "absolute bottom-0 left-0 right-0 h-[1.5px] bg-linear-to-r from-transparent via-emerald-700/25 dark:via-[#4EA885]/40 to-transparent pointer-events-none",
      container:
        "w-full max-w-[1680px] mx-auto px-3 sm:px-6 md:px-8 lg:px-10 2xl:px-14",
      innerRow:
        "relative flex justify-between items-center h-[64px] sm:h-[68px] gap-2",
      leftGroup: "flex items-center gap-2.5 sm:gap-3 min-w-0",
      brandStack:
        "flex flex-col sm:flex-row sm:items-center sm:gap-2.5 items-start min-w-0",
      brandDivider:
        "hidden sm:inline text-stone-300 dark:text-stone-700 font-light select-none text-xs",
      switcherWrapper: "relative mt-0.5 sm:mt-0",
      switcherButton:
        "group/switcher inline-flex items-center gap-1 text-[10.5px] sm:text-xs font-semibold text-stone-600 dark:text-stone-400 hover:text-stone-950 dark:hover:text-stone-100 leading-tight sm:leading-none px-2 py-1 -mx-1.5 rounded-lg hover:bg-stone-200/60 dark:hover:bg-white/[0.06] transition-all cursor-pointer outline-none",
      switcherChevronBase:
        "text-stone-400 group-hover/switcher:text-emerald-700 dark:group-hover/switcher:text-[#68C19D] transition-transform duration-200",
      switcherChevronOpen:
        "rotate-180 text-emerald-700 dark:text-[#68C19D]",
      dropdownMenu:
        "absolute left-0 mt-2 w-52 rounded-2xl bg-white dark:bg-[#1A1C20] border border-stone-200/90 dark:border-white/[0.09] shadow-xl p-1.5 z-50 animate-in fade-in zoom-in-95 duration-150 text-stone-900 dark:text-stone-100",
      dropdownHeader:
        "px-2.5 py-1.5 text-[9.5px] font-bold tracking-[0.12em] uppercase text-stone-400 dark:text-stone-500 select-none",
      dropdownItemActive:
        "bg-emerald-700/10 dark:bg-[#4EA885]/18 text-emerald-800 dark:text-[#86D4B4] font-bold",
      dropdownItemInactive:
        "text-stone-700 dark:text-stone-300 hover:text-stone-950 dark:hover:text-white hover:bg-stone-100/80 dark:hover:bg-white/[0.05] font-medium",
      dropdownItemBase:
        "w-full flex items-center justify-between px-2.5 py-2 rounded-xl text-xs transition-colors cursor-pointer outline-none text-left",
      dropdownIconActive: "text-emerald-700 dark:text-[#68C19D]",
      dropdownIconInactive: "text-stone-400",
      dropdownCheck: "text-emerald-700 dark:text-[#68C19D] shrink-0 ml-1.5",
      centerRail:
        "hidden lg:flex absolute left-1/2 -translate-x-1/2 items-center rounded-xl p-1 z-10 bg-stone-200/70 dark:bg-[#121315]/85 border border-stone-200/90 dark:border-white/[0.07]",
      centerItemBase:
        "relative flex items-center gap-2 px-4 py-1.5 rounded-lg text-xs tracking-wide transition-all outline-none select-none",
      centerItemActive:
        "bg-white dark:bg-[#22252A] text-emerald-800 dark:text-[#86D4B4] font-bold shadow-2xs",
      centerItemInactive:
        "text-stone-600 dark:text-stone-400 hover:text-stone-950 dark:hover:text-stone-100 hover:bg-white/50 dark:hover:bg-white/[0.04] font-semibold",
      centerIconActive: "text-emerald-700 dark:text-[#68C19D]",
      centerIconInactive: "text-stone-500 dark:text-stone-400",
      centerIconSize: 15,
      rightGroup: "flex items-center gap-1.5 sm:gap-3.5 shrink-0 z-20",
      utilityDock:
        "flex items-center p-0.5 rounded-lg bg-stone-200/70 dark:bg-[#121315]/85 border border-stone-200/90 dark:border-white/[0.07]",
      utilityButton:
        "flex items-center justify-center w-7.5 h-7.5 sm:w-8 sm:h-8 rounded-md text-stone-600 dark:text-stone-300 hover:text-emerald-700 dark:hover:text-[#68C19D] hover:bg-white/80 dark:hover:bg-white/[0.06] transition-all outline-none",
      utilityDivider:
        "w-px h-4 bg-stone-300/80 dark:bg-white/[0.08] mx-0.5",
      rightDivider:
        "hidden sm:block w-px h-6 bg-stone-200 dark:bg-white/[0.08] mx-0.5",
      profileGroup: "flex items-center gap-1.5 sm:gap-2",
      avatar:
        "w-7.5 h-7.5 sm:w-8 sm:h-8 rounded-full bg-emerald-700/12 dark:bg-[#4EA885]/18 text-emerald-800 dark:text-[#86D4B4] border border-emerald-700/25 dark:border-[#4EA885]/35 flex items-center justify-center font-bold text-xs select-none shadow-2xs",
      logoutButton:
        "p-1.5 rounded-lg text-stone-500 dark:text-stone-400 hover:text-rose-700 dark:hover:text-[#F09BA3] hover:bg-rose-700/10 dark:hover:bg-[#E88D96]/15 transition-colors cursor-pointer outline-none",
      mobileBar:
        "lg:hidden fixed bottom-0 left-0 w-full z-40 pb-[env(safe-area-inset-bottom)] border-t border-stone-200/90 dark:border-white/[0.08] bg-[#FAF9F6]/95 dark:bg-[#16181C]/95 backdrop-blur-xl transition-all",
      mobileBarInner:
        "flex items-center justify-around h-16 px-3 max-w-md mx-auto",
      mobileItemLink:
        "relative flex flex-col items-center justify-center w-full h-full gap-1 outline-none select-none touch-manipulation",
      mobileActiveIndicator:
        "absolute top-0 left-1/2 -translate-x-1/2 w-8 h-[2.5px] rounded-b-full bg-emerald-700 dark:bg-[#4EA885]",
      mobileIconActive: "text-emerald-700 dark:text-[#68C19D]",
      mobileIconInactive:
        "text-stone-500 dark:text-stone-400 hover:text-stone-800 dark:hover:text-stone-200",
      mobileIconSize: 19,
      mobileLabelActive:
        "text-emerald-800 dark:text-[#86D4B4] font-bold",
      mobileLabelInactive:
        "text-stone-500 dark:text-stone-400 font-semibold",
    },
    utilityHomeIcon: Home,
    utilityIconSize: 15,
    logoutIconSize: 15,
    emblemLink: {
      to: "/expenses",
      className: "group outline-none shrink-0",
      ariaLabel: "Kharcha Paani Home",
      content: (
        <svg
          width="32"
          height="32"
          viewBox="0 0 28 28"
          fill="none"
          className="h-8 sm:h-8.5 w-auto transition-transform duration-300 group-hover:scale-105 shrink-0"
        >
          <path
            d="M7 9L17 4.5L21 11"
            className="fill-emerald-700/15 stroke-emerald-700 dark:fill-[#4EA885]/20 dark:stroke-[#68C19D]"
            strokeWidth="1.4"
            strokeLinejoin="round"
          />
          <path
            d="M5 10H23V18.5C23 21.5 19.5 23.5 14 25C8.5 23.5 5 21.5 5 18.5V10Z"
            className="fill-white stroke-emerald-700 dark:fill-[#1A1C20] dark:stroke-[#68C19D]"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
          <text
            x="14"
            y="19.5"
            textAnchor="middle"
            className="fill-emerald-700 dark:fill-[#68C19D]"
            fontSize="9.5"
            fontWeight="700"
            fontFamily="'IBM Plex Mono', monospace"
          >
            ₹
          </text>
        </svg>
      ),
    },
    wordmarkLink: {
      to: "/expenses",
      className: "outline-none hover:opacity-90 transition-opacity max-w-full",
      content: (
        <div className="flex flex-col text-left leading-none select-none">
          <div
            style={{ fontFamily: "'Lora', serif" }}
            className="flex items-baseline text-[17px] sm:text-[20px] font-bold tracking-tight"
          >
            <span className="text-stone-950 dark:text-stone-50 inline-flex items-baseline">
              <span>Kha</span>
              <span
                style={{ fontFamily: "'IBM Plex Mono', monospace" }}
                className="font-bold text-[15px] sm:text-[18px] text-emerald-700 dark:text-[#68C19D] mx-[1px]"
              >
                ₹
              </span>
              <span>cha</span>
            </span>
            <span className="ml-1.5 text-emerald-700 dark:text-[#68C19D]">
              Paani
            </span>
          </div>

          <div className="hidden sm:flex items-center gap-1.5 mt-1">
            <div className="h-[1.5px] w-7 rounded-full bg-emerald-700/50 dark:bg-[#4EA885]/60" />
            <span
              style={{ fontFamily: "'IBM Plex Mono', monospace" }}
              className="text-[8px] font-semibold tracking-[0.2em] text-stone-500 dark:text-stone-400 uppercase"
            >
              Expense Tracker
            </span>
          </div>
        </div>
      ),
    },
  },

  SOUS_CHEF: {
    headerTag: "header",
    homePath: "/sous-chef/recipes",
    switcherLabel: "Sous Chef",
    initialsMode: "double",
    defaultInitials: "SC",
    mobileBrandTogglesDropdown: true,
    navItems: [],
    classes: {
      header:
        "sticky top-0 z-40 w-full transition-colors duration-300 bg-[#140F0A] border-b border-[#2C1F15] shadow-[0_4px_25px_rgba(0,0,0,0.6)] select-none font-sans",
      horizonLine:
        "absolute bottom-0 left-0 right-0 h-[1.5px] bg-gradient-to-r from-transparent via-[#f59e0b]/60 to-transparent pointer-events-none",
      container: "w-full mx-auto px-3 sm:px-6 lg:px-8 2xl:px-16 relative z-10",
      innerRow:
        "relative flex justify-between items-center h-[60px] sm:h-[72px] gap-2",
      leftGroup: "flex items-center gap-2 sm:gap-3.5",
      brandStack: "relative flex flex-row items-center gap-2 sm:gap-3",
      brandDivider:
        "hidden sm:inline text-stone-600 font-light select-none text-xs",
      switcherWrapper: "relative",
      switcherButton:
        "hidden sm:inline-flex group/switcher items-center gap-1 text-xs font-mono font-medium text-stone-400 hover:text-white leading-tight px-2 py-1 -mx-2 rounded-md hover:bg-white/5 transition-all cursor-pointer outline-none",
      switcherLabelClass: "font-semibold text-stone-300 group-hover/switcher:text-white",
      switcherChevronBase:
        "text-stone-500 group-hover/switcher:text-white transition-transform duration-200",
      switcherChevronOpen: "rotate-180 text-white",
      switcherChevronSize: 12,
      dropdownMenu:
        "absolute left-0 top-full mt-2 w-56 rounded-xl bg-[#140F0A]/98 backdrop-blur-xl border border-[#2C1F15] shadow-[0_12px_36px_rgba(0,0,0,0.85)] p-1 z-50 animate-in fade-in zoom-in-95 duration-150",
      dropdownHeader:
        "px-2.5 py-1.5 text-[9px] font-mono tracking-wider uppercase text-amber-500/80 select-none",
      dropdownItemActive:
        "bg-[#2B1D12] text-white font-semibold border border-amber-500/30",
      dropdownItemInactive:
        "text-stone-300 hover:text-white hover:bg-white/5 font-normal",
      dropdownItemBase:
        "w-full flex items-center justify-between px-2.5 py-2 rounded-lg text-xs font-sans transition-colors cursor-pointer outline-none text-left",
      dropdownIconActive: "text-[#f59e0b]",
      dropdownIconInactive: "text-stone-400",
      dropdownCheck: "text-[#f59e0b] shrink-0 ml-1.5",
      rightGroup: "flex items-center gap-1.5 sm:gap-3 shrink-0 z-20 font-sans",
      utilityDock:
        "flex items-center p-0.5 rounded-md sm:rounded-lg bg-black/40 border border-[#2C1F15] shrink-0",
      utilityButton:
        "flex items-center justify-center w-7 h-7 sm:w-8 sm:h-8 rounded text-stone-400 hover:text-white hover:bg-white/10 transition-all",
      utilityDivider: "w-px h-3.5 sm:h-4 bg-[#2C1F15] mx-0.5",
      rightDivider: "hidden sm:block w-px h-6 bg-[#2C1F15] mx-0.5 shrink-0",
      profileGroup: "flex items-center gap-1 sm:gap-2 shrink-0",
      avatar:
        "hidden sm:flex w-8 h-8 rounded-full bg-[#22170F] text-amber-200 border border-[#3A2618] items-center justify-center font-mono font-bold text-xs",
      logoutButton:
        "flex items-center justify-center w-8 h-8 rounded-md text-stone-400 hover:text-rose-400 hover:bg-rose-500/10 transition-colors cursor-pointer",
    },
    utilityHomeIcon: Grid,
    utilityIconSize: 15,
    logoutIconSize: 15,
    renderThemeIcons: (isDark) =>
      isDark ? (
        <Sun size={15} strokeWidth={2.2} className="text-amber-400" />
      ) : (
        <Moon size={15} strokeWidth={2.2} className="text-amber-200" />
      ),
    emblemLink: {
      to: "/sous-chef/recipes",
      className:
        "group flex items-center justify-center w-8 h-8 sm:w-10 sm:h-10 rounded-lg sm:rounded-xl bg-[#22170F] border border-[#3A2618] hover:border-[#f59e0b]/50 hover:bg-[#2C1E14] text-amber-200 hover:text-[#f59e0b] shadow-inner transition-all duration-200 outline-none shrink-0",
      title: "Sous Chef Home",
      content: (
        <UtensilsCrossed
          size={16}
          strokeWidth={2.3}
          className="text-[#f59e0b] group-hover:scale-105 transition-transform"
        />
      ),
    },
    renderMobileBrandButton: (isAppDropdownOpen, toggleDropdown) => (
      <button
        type="button"
        onClick={toggleDropdown}
        className="sm:hidden group/brand flex items-center outline-none py-0.5 cursor-pointer text-left"
        title="Switch Workspace Application"
        aria-haspopup="true"
        aria-expanded={isAppDropdownOpen}
      >
        <div className="flex flex-col text-left leading-none">
          <div className="flex items-center gap-1">
            <span className="text-[14px] font-sans font-black tracking-[0.1em] uppercase bg-gradient-to-r from-amber-100 via-amber-300 to-amber-500 bg-clip-text text-transparent">
              SOUS CHEF
            </span>
            <span className="text-amber-400 text-[9px]">✦</span>
            <ChevronDown
              size={11}
              className={`text-amber-400/80 transition-transform duration-200 ml-0.5 ${
                isAppDropdownOpen ? "rotate-180 text-white" : ""
              }`}
            />
          </div>
          <div className="flex items-center gap-1.5 mt-1">
            <span className="text-[6.5px] font-mono uppercase tracking-[0.2em] text-amber-200/80 font-bold">
              शाही रसोई • Est. 2026
            </span>
          </div>
        </div>
      </button>
    ),
    wordmarkLink: {
      to: "/sous-chef/recipes",
      className:
        "hidden sm:flex group/brand items-center outline-none py-0.5 cursor-pointer",
      title: "Sous Chef — Shahi Rasoi",
      content: (
        <div className="flex flex-col text-left leading-none">
          <div className="flex items-center gap-2">
            <span className="text-[20px] font-sans font-black tracking-[0.14em] uppercase bg-gradient-to-r from-amber-100 via-amber-300 to-amber-500 bg-clip-text text-transparent">
              SOUS CHEF
            </span>
            <span className="text-amber-400 text-xs">✦</span>
          </div>
          <div className="flex items-center gap-1.5 mt-1">
            <span className="h-px w-5 bg-gradient-to-r from-amber-500 to-transparent" />
            <span className="text-[7.5px] font-mono uppercase tracking-[0.32em] text-amber-200/80 font-bold">
              शाही रसोई • Est. 2026
            </span>
          </div>
        </div>
      ),
    },
    renderDesktopPrimaryAction: (onPrimary, label = "Add Recipe") => (
      <button
        type="button"
        onClick={onPrimary}
        className="flex items-center justify-center gap-1.5 w-8 h-8 sm:w-auto sm:h-auto sm:px-3.5 sm:py-2 rounded-md bg-[#f59e0b] hover:bg-[#d97706] text-[#140F0A] font-bold border border-[#f59e0b] text-[11px] tracking-wide active:scale-95 transition-all cursor-pointer outline-none shadow-xs shrink-0"
        title={label}
      >
        <Plus size={15} strokeWidth={3} />
        <span className="hidden sm:inline">{label}</span>
      </button>
    ),
  },

  SHOW_RATER: {
    headerTag: "header",
    homePath: "/tv-rater",
    switcherLabel: "Show Rater",
    initialsMode: "double",
    defaultInitials: "PT",
    fonts: {
      id: "plottwist-locked-fonts",
      href: "https://fonts.googleapis.com/css2?family=Bungee&family=Space+Grotesk:wght@600;700&family=Space+Mono:wght@400;700&display=swap",
      bodyStyle: {
        "--font-sans": "'Space Grotesk', sans-serif",
        "--font-mono": "'Space Mono', monospace",
        fontFamily: "'Space Grotesk', sans-serif",
      },
    },
    navItems: [
      { name: "Home", path: "/tv-rater", icon: Home },
      { name: "Lists", path: "/tv-rater/lists", icon: List },
      { name: "Catalog", path: "/tv-rater/catalog", icon: List },
      { name: "Stats", path: "/tv-rater/stats", icon: BarChart3 },
    ],
    classes: {
      header:
        "sticky top-0 z-40 w-full transition-colors duration-300 bg-[#12171F] border-b border-[#2C3545] shadow-[0_4px_25px_rgba(0,0,0,0.5)] select-none font-sans",
      horizonLine:
        "absolute bottom-0 left-0 right-0 h-[1.5px] bg-gradient-to-r from-transparent via-pink-500/60 to-transparent pointer-events-none",
      container: "w-full mx-auto px-4 sm:px-6 lg:px-8 2xl:px-16 relative z-10",
      innerRow: "relative flex justify-between items-center h-[72px]",
      leftGroup: "flex items-center gap-2.5 sm:gap-3.5",
      brandStack:
        "flex flex-col sm:flex-row sm:items-center sm:gap-3 items-start justify-center",
      brandDivider:
        "hidden sm:inline text-stone-600 font-light select-none text-xs",
      switcherWrapper: "relative mt-0.5 sm:mt-0",
      switcherButton:
        "group/switcher inline-flex items-center gap-1 text-[10px] sm:text-xs font-mono font-bold text-stone-400 hover:text-white leading-tight px-1.5 sm:px-2 py-0.5 -mx-1.5 sm:-mx-2 rounded-xs hover:bg-white/5 transition-all cursor-pointer outline-none",
      switcherLabelClass: "text-stone-300 group-hover/switcher:text-white",
      switcherChevronBase:
        "text-stone-500 group-hover/switcher:text-white transition-transform duration-200",
      switcherChevronOpen: "rotate-180 text-pink-400",
      dropdownMenu:
        "absolute left-0 mt-1.5 w-56 rounded-xs bg-[#161B22]/98 backdrop-blur-xl border-2 border-[#2C3545] shadow-[0_12px_36px_rgba(0,0,0,0.8)] p-1 z-50 animate-in fade-in zoom-in-95 duration-150",
      dropdownHeader:
        "px-2.5 py-1.5 text-[9px] font-mono tracking-wider uppercase text-stone-400 select-none",
      dropdownItemActive: "bg-pink-500/15 text-pink-400 font-bold",
      dropdownItemInactive:
        "text-stone-300 hover:text-white hover:bg-white/5 font-normal",
      dropdownItemBase:
        "w-full flex items-center justify-between px-2.5 py-2 rounded-2xs text-xs font-mono transition-colors cursor-pointer outline-none text-left",
      dropdownIconActive: "text-pink-400",
      dropdownIconInactive: "text-stone-400",
      dropdownCheck: "text-pink-400 shrink-0 ml-1.5",
      centerRail:
        "hidden lg:flex absolute left-1/2 -translate-x-1/2 items-center rounded-xs p-1 shadow-inner z-10 bg-[#161B22]/90 border border-[#2C3545] backdrop-blur-md",
      centerItemBase:
        "relative flex items-center gap-2 px-3.5 py-2 rounded-2xs text-xs font-mono tracking-wide transition-all outline-none select-none",
      centerItemActive:
        "bg-[#1B2230] text-white border border-pink-400/50 shadow-[inset_0_1px_0_0_rgba(255,255,255,0.1)] font-bold",
      centerItemInactive:
        "text-stone-400 hover:text-white hover:bg-white/5 border border-transparent font-normal",
      centerIconActive: "text-pink-400",
      centerIconInactive: "text-stone-400",
      centerIconSize: 15,
      rightGroup: "flex items-center gap-2.5 sm:gap-3 shrink-0 z-20 font-sans",
      utilityDock:
        "flex items-center p-0.5 rounded-xs bg-[#161B22] border border-[#2C3545] shrink-0",
      utilityButton:
        "flex items-center justify-center w-8 h-8 rounded-2xs text-stone-400 hover:text-white hover:bg-white/10 transition-all outline-none",
      utilityDivider: "w-px h-4 bg-[#2C3545] mx-0.5",
      rightDivider: "hidden sm:block w-px h-6 bg-[#2C3545] mx-0.5 shrink-0",
      profileGroup: "flex items-center gap-2 shrink-0",
      avatar:
        "w-8 h-8 rounded-full bg-[#161B22] text-stone-200 border border-[#2C3545] flex items-center justify-center font-mono font-bold text-xs select-none shadow-xs",
      logoutButton:
        "p-1.5 rounded-xs text-stone-400 hover:text-rose-400 hover:bg-rose-500/10 transition-colors cursor-pointer outline-none",
      mobileBar:
        "lg:hidden fixed bottom-0 left-0 w-full z-40 pb-[env(safe-area-inset-bottom)] font-sans border-t bg-[#12171F]/95 border-[#2C3545] backdrop-blur-2xl transition-all shadow-[0_-8px_30px_rgba(0,0,0,0.7)]",
      mobileBarInner:
        "flex items-center justify-around h-16 px-2 max-w-lg mx-auto",
      mobileItemLink:
        "relative flex flex-col items-center justify-center w-full h-full gap-1 outline-none select-none",
      mobileActiveIndicator:
        "absolute top-0 left-1/2 -translate-x-1/2 w-8 h-[2px] rounded-b-full bg-pink-400 shadow-[0_2px_8px_rgba(244,114,182,0.7)]",
      mobileIconActive: "text-pink-400",
      mobileIconInactive: "text-stone-400 hover:text-white",
      mobileIconSize: 18,
      mobileLabelActive: "font-mono text-white font-bold",
      mobileLabelInactive: "font-mono text-stone-400",
    },
    utilityHomeIcon: Home,
    utilityIconSize: 16,
    logoutIconSize: 16,
    renderThemeIcons: (isDark) =>
      isDark ? (
        <Sun size={16} strokeWidth={2.2} className="text-amber-400" />
      ) : (
        <Moon size={16} strokeWidth={2.2} className="text-pink-400" />
      ),
    emblemLink: {
      to: "/tv-rater",
      className:
        "group flex items-center justify-center w-9 h-9 sm:w-10 sm:h-10 rounded-xs bg-[#161B22] border border-[#2C3545] hover:border-pink-400/60 hover:bg-[#1B2230] text-stone-300 hover:text-pink-400 shadow-inner transition-all duration-200 outline-none shrink-0",
      title: "Plot Twist Home",
      content: (
        <Clapperboard
          size={18}
          strokeWidth={2.3}
          className="text-pink-400 group-hover:scale-105 transition-transform"
        />
      ),
    },
    wordmarkLink: {
      to: "/tv-rater",
      className: "group/brand flex items-center gap-2 outline-none py-0.5",
      title: "Plot Twist — Screen Vault",
      content: (
        <>
          <div
            style={{ fontFamily: "'Bungee', sans-serif" }}
            className="flex items-baseline leading-none text-base sm:text-lg font-normal tracking-[0.02em]"
          >
            <span className="text-white">plot</span>
            <span className="text-pink-400">twist</span>
          </div>

          <div className="flex items-center gap-1 shrink-0 pb-0.5">
            <span className="w-1.5 h-1.5 rounded-full bg-pink-500 shadow-[0_0_6px_rgba(236,72,153,0.6)]" />
            <span className="w-1.5 h-1.5 rounded-full bg-amber-400 shadow-[0_0_6px_rgba(251,191,36,0.6)]" />
            <span className="w-1.5 h-1.5 rounded-full bg-fuchsia-400 shadow-[0_0_6px_rgba(232,121,249,0.6)]" />
          </div>
        </>
      ),
    },
    renderDesktopPrimaryAction: (onPrimary, label = "Add Rating") => (
      <button
        type="button"
        onClick={onPrimary}
        className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 sm:px-3.5 sm:py-2 rounded-xs bg-pink-500 hover:bg-pink-600 text-white font-mono font-bold border border-pink-400/60 text-[11px] uppercase tracking-wider active:scale-95 transition-all cursor-pointer outline-none shadow-xs shrink-0"
      >
        <Plus size={14} strokeWidth={3} className="shrink-0 text-white" />
        <span>{label}</span>
      </button>
    ),
    renderMobilePrimaryAction: (onPrimary) => (
      <button
        type="button"
        onClick={onPrimary}
        className="relative flex flex-col items-center justify-center w-full h-full gap-1 outline-none select-none text-stone-300 hover:text-white cursor-pointer"
      >
        <div className="mt-0.5 p-1 rounded-xs bg-pink-500 text-white shadow-xs">
          <Plus size={14} strokeWidth={3} />
        </div>
        <span className="text-[10px] font-mono tracking-wide text-stone-300">
          Add
        </span>
      </button>
    ),
  },

  BOOK_TRACKER: {
    headerTag: "header",
    homePath: "/book-tracker/calendar",
    switcherLabel: "Book Library",
    initialsMode: "double",
    defaultInitials: "BM",
    fonts: {
      id: "bookmarkd-locked-fonts",
      href: "https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,500;0,600;0,700;1,500;1,600;1,700&family=Fira+Code:wght@500;600;700&family=Spectral:ital,wght@0,600;0,700;1,600;1,700&family=Work+Sans:wght@400;500;600;700&display=swap",
      bodyStyle: { fontFamily: "'Cormorant Garamond', Georgia, serif" },
      avatarStyle: { fontFamily: "'Fira Code', monospace" },
    },
    navItems: [
      { name: "Calendar", path: "/book-tracker/calendar", icon: CalendarIcon },
      { name: "Library", path: "/book-tracker/books", icon: BookOpen },
      { name: "Journal", path: "/book-tracker/journal", icon: Feather },
      { name: "Stats", path: "/book-tracker/stats", icon: BarChart3 },
    ],
    classes: {
      header:
        "sticky top-0 z-40 w-full transition-colors duration-300 bg-[#3B2B22]/95 dark:bg-[#231914]/95 backdrop-blur-md border-b border-[#5A4234] dark:border-[#3D2E25] shadow-[0_4px_18px_rgba(25,15,8,0.22)] select-none",
      container:
        "w-full mx-auto px-4 sm:px-6 lg:px-8 2xl:px-16 relative z-10",
      innerRow: "relative flex justify-between items-center h-[68px]",
      leftGroup: "flex items-center gap-3 sm:gap-3.5",
      brandStack:
        "flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-3 items-start justify-center",
      brandDivider:
        "hidden sm:inline-block h-4 w-[1px] bg-[#5A4234] dark:bg-[#2E221B] select-none",
      brandDividerEmpty: true,
      switcherWrapper: "relative",
      switcherButton:
        "group/switcher inline-flex items-center gap-1.5 text-[9px] sm:text-[10px] font-semibold uppercase tracking-[0.14em] text-[#E6CFA8] hover:text-[#FAF4E8] px-2 py-0.5 sm:px-2.5 sm:py-1 rounded-full bg-[#2A1E17]/75 dark:bg-[#17100C]/85 border border-[#5A4234]/80 dark:border-[#3D2E25] hover:border-[#D9B675]/60 transition-all cursor-pointer outline-none",
      switcherButtonStyle: { fontFamily: "'Fira Code', monospace" },
      switcherChevronBase:
        "text-[#D9B675]/85 transition-transform duration-150",
      switcherChevronOpen: "rotate-180 text-[#FAF4E8]",
      switcherChevronSize: 10,
      dropdownMenu:
        "absolute left-0 mt-1.5 w-56 rounded-lg bg-[#FAF6EC] dark:bg-[#181614] border border-[#CBBFA8] dark:border-[#3A332C] shadow-xl p-1 z-50 animate-in fade-in zoom-in-95 duration-100",
      dropdownHeader:
        "px-2.5 py-1.5 text-[9px] font-bold tracking-[0.16em] uppercase text-[#8E8273] border-b border-[#E5DEC9] dark:border-[#2A2520] mb-1 select-none",
      dropdownHeaderStyle: { fontFamily: "'Fira Code', monospace" },
      dropdownItemActive:
        "bg-[#7C2D36] text-[#FAF6EC] dark:bg-[#D97782] dark:text-zinc-950 font-bold",
      dropdownItemInactive:
        "text-[#2C241E] dark:text-[#E8E0D4] hover:bg-[#EAE3D3] dark:hover:bg-[#24201C] font-medium",
      dropdownItemBase:
        "w-full flex items-center justify-between px-2.5 py-2 rounded-md text-xs transition-colors cursor-pointer outline-none text-left",
      dropdownIconActive: "text-[#FAF6EC] dark:text-zinc-950",
      dropdownIconInactive: "text-[#8C6D46]",
      dropdownCheck: "text-[#FAF6EC] dark:text-zinc-950 shrink-0 ml-1.5",
      centerRail:
        "hidden lg:flex absolute left-1/2 -translate-x-1/2 items-center rounded-lg p-1 z-10 bg-[#2A1E17]/80 dark:bg-[#16100C]/90 border border-[#5A4234] dark:border-[#3D2E25]",
      centerItemBase:
        "relative flex items-center gap-2 px-4 py-1 rounded-md text-[14px] tracking-wide transition-all outline-none select-none",
      centerItemActive: "bg-[#F5E6CC] text-[#2A1F18] shadow-2xs font-bold",
      centerItemInactive:
        "text-[#E5D7C3] hover:text-[#FAF4E8] hover:bg-white/10 font-semibold",
      centerIconActive: "text-[#2A1F18]",
      centerIconInactive: "text-[#D9B675]/75",
      centerIconSize: 14,
      rightGroup: "flex items-center gap-2 sm:gap-2.5 shrink-0 z-20",
      utilityDock:
        "flex items-center p-0.5 rounded-lg bg-[#2A1E17]/75 dark:bg-[#130E0B]/85 border border-[#5A4234] dark:border-[#2E221B] shrink-0",
      utilityButton:
        "flex items-center justify-center w-8 h-8 rounded-md text-[#D6C7AE] hover:text-[#FAF4E8] hover:bg-white/10 transition-colors outline-none",
      utilityDivider: "w-[1px] h-4 bg-[#5A4234] mx-0.5",
      rightDivider: "hidden sm:block w-[1px] h-5 bg-[#5A4234] mx-0.5 shrink-0",
      profileGroup: "flex items-center gap-2 shrink-0",
      avatar:
        "w-8 h-8 rounded-full bg-[#2A1E17] text-[#F5E6CC] border border-[#6E513E] flex items-center justify-center font-bold text-xs select-none shadow-2xs",
      logoutButton:
        "flex items-center justify-center w-8 h-8 rounded-md text-[#D6C7AE] hover:text-[#E58E97] hover:bg-white/10 transition-colors cursor-pointer outline-none",
      mobileBar:
        "lg:hidden fixed bottom-0 left-0 w-full z-40 pb-[env(safe-area-inset-bottom)] border-t bg-[#3B2B22]/95 dark:bg-[#231914]/95 border-[#5A4234] dark:border-[#3D2E25] backdrop-blur-xl transition-colors",
      mobileBarInner:
        "flex items-center justify-around h-15 px-2 max-w-lg mx-auto",
      mobileItemLink:
        "relative flex flex-col items-center justify-center w-full h-full gap-1 outline-none select-none",
      mobileActiveIndicator:
        "absolute top-0 left-1/2 -translate-x-1/2 w-8 h-[2px] rounded-b-full bg-[#D9B675]",
      mobileIconActive: "text-[#F5E6CC]",
      mobileIconInactive: "text-[#B8A68B]",
      mobileIconSize: 17,
      mobileLabelActive: "text-[#F5E6CC] font-bold",
      mobileLabelInactive: "text-[#B8A68B] font-medium",
    },
    utilityHomeIcon: Home,
    utilityIconSize: 15,
    logoutIconSize: 15,
    renderThemeIcons: (isDark) =>
      isDark ? (
        <Sun size={15} strokeWidth={2.1} className="text-[#D9B675]" />
      ) : (
        <Moon size={15} strokeWidth={2.1} className="text-[#F5E6CC]" />
      ),
    emblemLink: {
      to: "/book-tracker/calendar",
      className:
        "group relative flex items-center justify-center w-9 h-9 sm:w-10 sm:h-10 rounded-lg bg-[#F5E6CC] text-[#2A1F18] border border-[#D9B675]/60 shadow-xs hover:bg-[#7C2D36] hover:text-[#FAF6EC] hover:border-[#7C2D36] hover:scale-[1.03] active:scale-95 transition-all duration-150 outline-none shrink-0",
      title: "Bookmark’d — Habit Calendar",
      content: <BookOpen size={17} strokeWidth={2.1} />,
    },
    wordmarkLink: {
      to: "/book-tracker/calendar",
      className: "group/brand inline-flex items-center outline-none",
      title: "Bookmark’d — Personal Library & Reading Habit",
      content: (
        <div
          style={{ fontFamily: "'Cormorant Garamond', Georgia, serif" }}
          className="inline-flex items-baseline text-[22px] sm:text-[27px] leading-none tracking-[-0.02em]"
        >
          <span className="font-bold text-[#FAF4E8]">Bookmark</span>

          <span className="inline-flex items-baseline mx-[0.5px]">
            <svg
              viewBox="0 0 16 24"
              className="w-[9px] sm:w-[11px] h-[13px] sm:h-[16px] self-start mt-[2px] -rotate-6 origin-top overflow-visible shrink-0 transition-transform duration-200 group-hover/brand:rotate-0"
              fill="none"
              aria-hidden="true"
            >
              <path
                d="M2.5 2H10.5L13.5 5V21.5L8 17.2L2.5 21.5V2Z"
                className="fill-[#F5E6CC]"
              />
              <path
                d="M4.5 4.2H9.6L11.5 6.1V17.4L8 14.8L4.5 17.4V4.2Z"
                className="stroke-[#8C6D46]/65"
                strokeWidth="1"
              />
            </svg>

            <span className="italic font-semibold text-[#F5E6CC] ml-[0.5px]">
              d
            </span>
          </span>
        </div>
      ),
    },
    renderDesktopSecondaryAction: (onSecondary) => (
      <button
        type="button"
        onClick={onSecondary}
        style={{ fontFamily: "'Fira Code', monospace" }}
        className="hidden md:flex items-center gap-1.5 h-8.5 px-3 rounded-md bg-[#2A1E17]/75 hover:bg-[#2A1E17] text-[#F5E6CC] border border-[#5A4234] text-[11px] font-semibold uppercase tracking-wider active:translate-y-[1px] transition-all cursor-pointer outline-none shrink-0"
      >
        <Flame size={13} className="text-[#E58E97]" />
        <span>Check-In</span>
      </button>
    ),
    renderDesktopPrimaryAction: (onPrimary, label = "Add Book") => (
      <button
        type="button"
        onClick={onPrimary}
        style={{ fontFamily: "'Fira Code', monospace" }}
        className="hidden sm:flex items-center gap-1.5 h-8.5 px-3.5 rounded-md bg-[#F5E6CC] hover:bg-[#E6CFA8] text-[#2A1F18] border border-[#D9B675]/70 font-bold text-[11px] uppercase tracking-wider active:translate-y-[1px] transition-all cursor-pointer outline-none shrink-0"
      >
        <Plus size={13} strokeWidth={2.8} />
        <span>{label}</span>
      </button>
    ),
    renderMobileSecondaryAction: (onSecondary) => (
      <button
        type="button"
        onClick={onSecondary}
        className="relative flex flex-col items-center justify-center w-full h-full gap-1 outline-none select-none text-[#F5E6CC] cursor-pointer"
      >
        <div className="mt-0.5 p-1 rounded-md border border-[#5A4234] bg-[#2A1E17] text-[#E58E97]">
          <Flame size={13} strokeWidth={2.4} />
        </div>
        <span className="text-[10px] font-semibold tracking-wide">Log</span>
      </button>
    ),
    renderMobilePrimaryAction: (onPrimary) => (
      <button
        type="button"
        onClick={onPrimary}
        className="relative flex flex-col items-center justify-center w-full h-full gap-1 outline-none select-none text-[#F5E6CC] cursor-pointer"
      >
        <div className="mt-0.5 p-1 rounded-md bg-[#F5E6CC] text-[#2A1F18]">
          <Plus size={13} strokeWidth={2.8} />
        </div>
        <span className="text-[10px] font-semibold tracking-wide">Add</span>
      </button>
    ),
  },
};
