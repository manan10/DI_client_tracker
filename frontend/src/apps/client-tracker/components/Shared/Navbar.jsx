import React, { useState, useEffect, useRef, useMemo } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  Users,
  LogOut,
  Sun,
  Moon,
  SettingsIcon,
  Menu,
  BarChart3,
  ListTodo,
  Calculator,
  ChevronDown,
  ReceiptIndianRupee,
  Clapperboard,
  Check,
  Home,
  UtensilsCrossed,
  Globe,
} from "lucide-react";
import { useAuth } from "../../../../shared/hooks/useAuth";
import Logo from "../../../../assets/logo_nobrand.png";

// Application registry matching Dalal Central / AppPicker
const allApps = [
  {
    id: "CLIENT_TRACKER",
    title: "CRM Portal",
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
];

const Navbar = () => {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isAppDropdownOpen, setIsAppDropdownOpen] = useState(false);
  const [isProfileMenuOpen, setIsProfileMenuOpen] = useState(false);
  const dropdownRef = useRef(null);
  const profileMenuRef = useRef(null);

  // Strict check: only apps included in user.allowedApps
  const authorizedApps = useMemo(() => {
    const userPermissions = user?.allowedApps || [];
    return allApps.filter((app) => userPermissions.includes(app.id));
  }, [user]);

  // Close dropdowns on click outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsAppDropdownOpen(false);
      }
      if (
        profileMenuRef.current &&
        !profileMenuRef.current.contains(event.target)
      ) {
        setIsProfileMenuOpen(false);
      }
    };

    if (isAppDropdownOpen || isProfileMenuOpen) {
      document.addEventListener("mousedown", handleClickOutside);
      document.addEventListener("touchstart", handleClickOutside);
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("touchstart", handleClickOutside);
    };
  }, [isAppDropdownOpen, isProfileMenuOpen]);

  const [isDark, setIsDark] = useState(() => {
    if (
      typeof document !== "undefined" &&
      document.documentElement.classList.contains("dark")
    ) {
      return true;
    }
    return (
      localStorage.theme === "dark" ||
      localStorage.getItem("app-theme") === "dark" ||
      (!("theme" in localStorage) &&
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

  // Keep Navbar theme icon synced if toggled elsewhere (e.g. Settings page)
  useEffect(() => {
    const root = document.documentElement;
    const observer = new MutationObserver(() => {
      const domIsDark = root.classList.contains("dark");
      setIsDark((prev) => (prev !== domIsDark ? domIsDark : prev));
    });
    observer.observe(root, { attributes: true, attributeFilter: ["class"] });
    return () => observer.disconnect();
  }, []);

  const handleLogout = () => {
    setIsMenuOpen(false);
    setIsAppDropdownOpen(false);
    setIsProfileMenuOpen(false);
    logout();
    navigate("/login");
  };

  const handleAppSelect = (path) => {
    setIsAppDropdownOpen(false);
    navigate(path);
  };

  const navItems = [
    { name: "Home", path: "/dashboard", icon: LayoutDashboard },
    { name: "Clients", path: "/directory", icon: Users },
    { name: "Ops", path: "/tasks", icon: ListTodo },
    { name: "Tools", path: "/tools", icon: Calculator },
    ...(user?.isAdmin
      ? [{ name: "Accounts", path: "/accounts", icon: BarChart3 }]
      : []),
    { name: "Settings", path: "/client/settings", icon: SettingsIcon },
  ];

  const mainMobileItems = navItems.slice(0, 5);
  const moreMobileItems = navItems.slice(5);

  const userInitials = user?.name ? user.name.charAt(0).toUpperCase() : "U";

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Sora:wght@400;500;600;700;800&display=swap');
        .navbar-sora,
        .navbar-sora *:not(.font-serif):not(.font-mono) {
          font-family: 'Sora', -apple-system, BlinkMacSystemFont, sans-serif;
        }
      `}</style>

      {/* ========================================= */}
      {/* TOP NAVIGATION BAR (Desktop & Mobile Top) */}
      {/* ========================================= */}
      <nav className="navbar-sora sticky top-0 z-40 w-full bg-white/95 dark:bg-[#212733]/95 backdrop-blur-xl border-b border-slate-200/90 dark:border-slate-700/90 text-slate-900 dark:text-slate-100 shadow-[0_2px_10px_-3px_rgba(15,23,42,0.05)] dark:shadow-[0_10px_28px_-8px_rgba(0,0,0,0.45)] transition-colors duration-300">
        <div className="absolute bottom-0 left-0 right-0 h-[1.5px] bg-gradient-to-r from-transparent via-sky-500/45 dark:via-sky-400/40 to-transparent pointer-events-none" />

        <div className="w-full max-w-[1680px] mx-auto px-4 sm:px-6 lg:px-8 2xl:px-12">
          <div className="relative flex justify-between items-center h-16 sm:h-[68px] gap-2">
            {/* --- LEFT: LOGO, FOLDED RIBBON BRANDING & CRM PORTAL SWITCHER --- */}
            <div className="flex items-center min-w-0 z-20">
              <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
                <Link to="/dashboard" className="group outline-none shrink-0">
                  <img
                    src={Logo}
                    alt="Dalal Investments Co-Pilot"
                    className="h-8 sm:h-9 w-auto transition-transform duration-300 group-hover:scale-105 shrink-0"
                  />
                </Link>

                <div className="flex flex-col sm:flex-row sm:items-center sm:gap-2.5 items-start min-w-0">
                  <Link
                    to="/dashboard"
                    className="group/brand flex flex-col text-left outline-none py-0.5 max-w-full"
                  >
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
                  </Link>

                  <span className="hidden sm:inline text-slate-300 dark:text-slate-600 font-light select-none text-xs">
                    |
                  </span>

                  {/* QUICK APP SWITCHER DROPDOWN TRIGGER */}
                  <div className="relative mt-0.5 sm:mt-0" ref={dropdownRef}>
                    <button
                      type="button"
                      onClick={() => setIsAppDropdownOpen((prev) => !prev)}
                      className="group/switcher inline-flex items-center gap-1 text-[11px] sm:text-xs font-semibold text-sky-600 dark:text-sky-400 sm:text-slate-600 sm:dark:text-slate-300 hover:text-slate-900 dark:hover:text-white leading-none px-1.5 py-0.5 -mx-1.5 rounded-md hover:bg-slate-100 dark:hover:bg-[#29303E] transition-all cursor-pointer outline-none"
                      title="Switch Application"
                      aria-haspopup="true"
                      aria-expanded={isAppDropdownOpen}
                    >
                      <span>CRM Portal</span>
                      <ChevronDown
                        size={11}
                        className={`text-sky-500 sm:text-slate-400 group-hover/switcher:text-sky-600 dark:group-hover/switcher:text-sky-300 transition-transform duration-200 ${
                          isAppDropdownOpen
                            ? "rotate-180 text-sky-600 dark:text-sky-300"
                            : ""
                        }`}
                      />
                    </button>

                    {isAppDropdownOpen && (
                      <div className="absolute left-0 mt-2 w-56 rounded-xl bg-white dark:bg-[#212733] border border-slate-200 dark:border-slate-700 shadow-[0_14px_36px_-8px_rgba(15,23,42,0.16)] dark:shadow-[0_18px_42px_-8px_rgba(0,0,0,0.65)] p-1.5 z-50 animate-in fade-in zoom-in-95 duration-150">
                        <div className="px-2.5 py-1.5 text-[9px] font-mono font-bold tracking-wider uppercase text-slate-400 dark:text-slate-400 select-none">
                          Switch Workspace
                        </div>

                        <div className="flex flex-col gap-0.5">
                          {authorizedApps.length === 0 ? (
                            <div className="px-3 py-2 text-center text-xs text-slate-400">
                              No accessible apps
                            </div>
                          ) : (
                            authorizedApps.map((app) => {
                              const AppIcon = app.icon;
                              const isCurrent =
                                (app.id === "CLIENT_TRACKER" &&
                                  (location.pathname.startsWith("/dashboard") ||
                                    location.pathname.startsWith("/directory") ||
                                    location.pathname.startsWith("/tasks") ||
                                    location.pathname.startsWith("/tools") ||
                                    location.pathname.startsWith("/accounts") ||
                                    location.pathname.startsWith("/client"))) ||
                                (app.id === "EXPENSE_TRACKER" &&
                                  location.pathname.startsWith("/expenses")) ||
                                (app.id === "SHOW_RATER" &&
                                  location.pathname.startsWith("/tv-rater")) ||
                                (app.id === "SOUS_CHEF" &&
                                  location.pathname.startsWith("/sous-chef"));

                              return (
                                <button
                                  key={app.id}
                                  type="button"
                                  onClick={() => handleAppSelect(app.path)}
                                  className={`w-full flex items-center justify-between px-2.5 py-2 rounded-lg text-xs transition-colors cursor-pointer outline-none text-left border ${
                                    isCurrent
                                      ? "bg-sky-50 dark:bg-[#29303E] border-sky-200 dark:border-sky-400/40 text-sky-900 dark:text-white font-semibold"
                                      : "border-transparent text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-50 dark:hover:bg-[#29303E]/70 font-normal"
                                  }`}
                                >
                                  <div className="flex items-center gap-2.5 min-w-0">
                                    <AppIcon
                                      size={14}
                                      className={
                                        isCurrent
                                          ? "text-sky-600 dark:text-sky-400"
                                          : "text-slate-400 dark:text-slate-400"
                                      }
                                      strokeWidth={isCurrent ? 2.4 : 2}
                                    />
                                    <span className="truncate">{app.title}</span>
                                  </div>

                                  {isCurrent && (
                                    <Check
                                      size={13}
                                      strokeWidth={2.5}
                                      className="text-sky-600 dark:text-sky-400 shrink-0 ml-1.5"
                                    />
                                  )}
                                </button>
                              );
                            })
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* --- CENTER: CRISP PROFESSIONAL SEGMENTED PILLS (Desktop Only) --- */}
            <div className="hidden lg:flex absolute left-1/2 -translate-x-1/2 items-center gap-0.5 rounded-[4px] p-1 z-10 bg-slate-100/90 dark:bg-[#14171D] border border-slate-200/90 dark:border-slate-700/90">
              {navItems.map((item) => {
                const Icon = item.icon;
                const isActive = location.pathname === item.path;

                return (
                  <Link
                    key={item.name}
                    to={item.path}
                    className={`relative flex items-center gap-2 px-3.5 xl:px-4 py-1.5 rounded-[3px] text-xs tracking-tight transition-all outline-none select-none border ${
                      isActive
                        ? "bg-white dark:bg-[#29303E] text-sky-700 dark:text-white border-slate-200/90 dark:border-sky-400/50 shadow-2xs font-semibold"
                        : "text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-white/60 dark:hover:bg-[#212733] border-transparent font-medium"
                    }`}
                  >
                    <Icon
                      size={13.5}
                      className={
                        isActive
                          ? "text-sky-600 dark:text-sky-400"
                          : "text-slate-400 dark:text-slate-400"
                      }
                      strokeWidth={isActive ? 2.3 : 1.9}
                    />
                    <span>{item.name}</span>
                  </Link>
                );
              })}
            </div>

            {/* --- RIGHT: ROUNDED UTILITY DOCK & ROUNDED MONOGRAM --- */}
            <div className="flex items-center gap-2 sm:gap-3 shrink-0 z-20">
              {/* Mobile Compact Controls */}
              <div
                className="flex sm:hidden items-center gap-2 relative"
                ref={profileMenuRef}
              >
                <button
                  type="button"
                  onClick={() => setIsDark(!isDark)}
                  className="flex items-center justify-center w-9 h-9 rounded-xl bg-slate-100 dark:bg-[#14171D] border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 active:scale-95 transition-transform"
                  aria-label="Toggle Theme"
                >
                  {isDark ? (
                    <Sun size={16} className="text-amber-400" />
                  ) : (
                    <Moon size={16} className="text-sky-600" />
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => setIsProfileMenuOpen((p) => !p)}
                  className="flex items-center gap-1.5 pl-1.5 pr-2 py-1 rounded-full bg-sky-50 dark:bg-sky-500/20 border border-sky-200 dark:border-sky-400/40 text-sky-800 dark:text-sky-200 active:scale-95 transition-transform"
                  aria-label="Account & Quick Links"
                >
                  <span className="w-6.5 h-6.5 rounded-full bg-sky-600 dark:bg-sky-400 text-white dark:text-slate-950 flex items-center justify-center font-bold text-xs">
                    {userInitials}
                  </span>
                  <ChevronDown
                    size={12}
                    className={`transition-transform duration-150 ${
                      isProfileMenuOpen ? "rotate-180" : ""
                    }`}
                  />
                </button>

                {isProfileMenuOpen && (
                  <div className="absolute right-0 top-full mt-2 w-56 rounded-2xl bg-white dark:bg-[#212733] border border-slate-200 dark:border-slate-700 shadow-2xl p-2 z-50 animate-in fade-in zoom-in-95 duration-150">
                    <div className="px-3 py-2 border-b border-slate-100 dark:border-slate-700/80 mb-1.5">
                      <span className="block text-xs font-bold text-slate-900 dark:text-white truncate">
                        {user?.name || "Authorized User"}
                      </span>
                      <span className="block text-[10px] font-mono text-slate-500 dark:text-slate-400">
                        {user?.isAdmin ? "Administrator" : "Staff Member"}
                      </span>
                    </div>

                    <Link
                      to="/app-picker"
                      onClick={() => setIsProfileMenuOpen(false)}
                      className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-[#29303E]"
                    >
                      <Home
                        size={15}
                        className="text-sky-600 dark:text-sky-400"
                      />
                      <span>All Applications</span>
                    </Link>

                    <Link
                      to="/"
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => setIsProfileMenuOpen(false)}
                      className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-[#29303E]"
                    >
                      <Globe
                        size={15}
                        className="text-sky-600 dark:text-sky-400"
                      />
                      <span>Public Website</span>
                    </Link>

                    <div className="my-1 border-t border-slate-100 dark:border-slate-700/80" />

                    <button
                      type="button"
                      onClick={handleLogout}
                      className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs font-semibold text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-500/15 text-left"
                    >
                      <LogOut size={15} />
                      <span>Sign Out</span>
                    </button>
                  </div>
                )}
              </div>

              {/* Desktop & Tablet Rounded Utility Dock */}
              <div className="hidden sm:flex items-center p-0.5 rounded-lg bg-slate-100/90 dark:bg-[#14171D] border border-slate-200/90 dark:border-slate-700/90">
                <Link
                  to="/app-picker"
                  className="flex items-center justify-center w-8 h-8 rounded-md text-slate-600 dark:text-slate-300 hover:text-sky-600 dark:hover:text-sky-300 hover:bg-white dark:hover:bg-[#29303E] transition-all outline-none"
                  aria-label="App Switcher"
                  title="App Switcher"
                >
                  <Home size={15} strokeWidth={2.2} />
                </Link>

                <div className="w-px h-4 bg-slate-200 dark:bg-slate-700 mx-0.5" />

                <Link
                  to="/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-center w-8 h-8 rounded-md text-slate-600 dark:text-slate-300 hover:text-sky-600 dark:hover:text-sky-300 hover:bg-white dark:hover:bg-[#29303E] transition-all outline-none"
                  aria-label="Open Public Website"
                  title="Open Public Website"
                >
                  <Globe size={15} strokeWidth={2.2} />
                </Link>

                <div className="w-px h-4 bg-slate-200 dark:bg-slate-700 mx-0.5" />

                <button
                  type="button"
                  onClick={() => setIsDark(!isDark)}
                  className="flex items-center justify-center w-8 h-8 rounded-md text-slate-600 dark:text-slate-300 hover:text-sky-600 dark:hover:text-sky-300 hover:bg-white dark:hover:bg-[#29303E] transition-all outline-none cursor-pointer"
                  aria-label="Toggle Theme"
                  title={
                    isDark ? "Switch to Light Mode" : "Switch to Dark Mode"
                  }
                >
                  {isDark ? (
                    <Sun size={15} strokeWidth={2.2} className="text-amber-400" />
                  ) : (
                    <Moon size={15} strokeWidth={2.2} className="text-sky-600" />
                  )}
                </button>
              </div>

              {/* Hardware Vertical Divider */}
              <div className="hidden sm:block w-px h-6 bg-slate-200 dark:bg-slate-700 mx-0.5" />

              {/* Desktop Rounded User Profile Monogram & Logout */}
              <div className="hidden sm:flex items-center gap-2">
                <div
                  className="w-8 h-8 rounded-full bg-sky-50 dark:bg-sky-500/20 text-sky-700 dark:text-sky-300 border border-sky-200 dark:border-sky-400/40 flex items-center justify-center font-bold text-xs select-none shadow-xs"
                  title={
                    user?.name
                      ? `${user.name} (${user?.isAdmin ? "Admin" : "Staff"})`
                      : "User"
                  }
                >
                  {userInitials}
                </div>

                <button
                  type="button"
                  onClick={handleLogout}
                  className="p-1.5 rounded-lg text-slate-500 dark:text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-500/15 transition-colors cursor-pointer outline-none"
                  title="Sign Out"
                >
                  <LogOut size={15} />
                </button>
              </div>
            </div>
          </div>
        </div>
      </nav>

      {/* ========================================= */}
      {/* MOBILE BOTTOM NAVIGATION BAR              */}
      {/* ========================================= */}
      <div className="navbar-sora lg:hidden fixed bottom-0 left-0 w-full z-40 pb-[env(safe-area-inset-bottom)] border-t border-stone-400/20 dark:border-white/10 bg-[#232730]/95 dark:bg-[#16181D]/95 backdrop-blur-2xl transition-all">
        <div className="flex items-center justify-around h-16 px-3 max-w-md mx-auto">
          {mainMobileItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path;

            return (
              <Link
                key={item.name}
                to={item.path}
                className="relative flex flex-col items-center justify-center w-full h-full gap-1 outline-none select-none"
              >
                {isActive && (
                  <div className="absolute top-0 left-1/2 -translate-x-1/2 w-8 h-[2.5px] rounded-b-full bg-sky-500 shadow-[0_2px_8px_rgba(14,165,233,0.75)]" />
                )}
                <div
                  className={`mt-0.5 transition-colors ${
                    isActive
                      ? "text-sky-400"
                      : "text-slate-400 hover:text-white"
                  }`}
                >
                  <Icon size={19} strokeWidth={isActive ? 2.5 : 2} />
                </div>
                <span
                  className={`text-[10px] font-medium tracking-wide ${
                    isActive ? "text-white font-bold" : "text-slate-400"
                  }`}
                >
                  {item.name}
                </span>
              </Link>
            );
          })}

          {moreMobileItems.length > 0 && (
            <button
              type="button"
              onClick={() => setIsMenuOpen(true)}
              className="relative flex flex-col items-center justify-center w-full h-full gap-1 outline-none text-slate-400 hover:text-white transition-colors cursor-pointer"
            >
              <div className="mt-0.5">
                <Menu size={19} strokeWidth={2.2} />
              </div>
              <span className="text-[10px] font-medium tracking-wide">
                More
              </span>
            </button>
          )}
        </div>
      </div>

      {/* ========================================= */}
      {/* MOBILE "MORE" BOTTOM SHEET                */}
      {/* ========================================= */}
      {isMenuOpen && (
        <div className="navbar-sora lg:hidden fixed inset-0 z-100 flex justify-center items-end">
          <div
            className="absolute inset-0 bg-slate-950/70 backdrop-blur-sm animate-in fade-in duration-200"
            onClick={() => setIsMenuOpen(false)}
          />

          <div className="relative w-full max-w-md bg-[#16181D] text-white rounded-t-3xl shadow-2xl border-t border-white/10 p-6 pb-[calc(2rem+env(safe-area-inset-bottom))] animate-in slide-in-from-bottom-full duration-300 ease-out font-sans">
            <div className="w-12 h-1.5 bg-white/20 rounded-full mx-auto mb-6" />

            <div className="flex items-center gap-3.5 mb-6 px-1">
              <div className="w-10 h-10 rounded-full bg-sky-500/20 text-sky-300 font-mono font-bold text-sm flex items-center justify-center border border-sky-400/40">
                {userInitials}
              </div>
              <div className="flex flex-col">
                <span className="text-sm font-bold text-white leading-tight">
                  {user?.name || "Authorized User"}
                </span>
                <span className="text-xs font-mono font-medium text-stone-400 mt-0.5">
                  {user?.isAdmin ? "Administrator Account" : "Staff Member"}
                </span>
              </div>
            </div>

            <hr className="mb-4 border-white/10" />

            <div className="flex flex-col gap-1.5">
              {moreMobileItems.map((item) => (
                <Link
                  key={item.name}
                  to={item.path}
                  onClick={() => setIsMenuOpen(false)}
                  className="flex items-center gap-3.5 px-3.5 py-3 rounded-xl hover:bg-white/5 border border-transparent hover:border-white/10 transition-colors group outline-none"
                >
                  <div className="flex items-center justify-center w-9 h-9 rounded-lg bg-white/5 text-slate-400 group-hover:text-white transition-colors shrink-0 border border-white/5">
                    <item.icon size={17} strokeWidth={2.2} />
                  </div>
                  <span className="text-sm font-medium text-stone-200 group-hover:text-white">
                    {item.name}
                  </span>
                </Link>
              ))}

              <hr className="my-2 border-white/10" />

              <button
                type="button"
                onClick={handleLogout}
                className="flex items-center gap-3.5 px-3.5 py-3 rounded-xl hover:bg-rose-500/10 border border-transparent hover:border-rose-500/20 text-slate-300 hover:text-rose-400 transition-colors group outline-none w-full text-left cursor-pointer"
              >
                <div className="flex items-center justify-center w-9 h-9 rounded-lg bg-white/5 text-slate-400 group-hover:text-rose-400 group-hover:bg-rose-500/20 transition-colors shrink-0 border border-white/5">
                  <LogOut size={17} strokeWidth={2.2} />
                </div>
                <span className="text-sm font-semibold">Sign Out Securely</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default Navbar;