import React, { useState, useEffect, useRef, useMemo } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  BookOpen,
  Calendar as CalendarIcon,
  BarChart3,
  Plus,
  Sun,
  Moon,
  LogOut,
  ChevronDown,
  Users,
  ReceiptIndianRupee,
  Clapperboard,
  Check,
  UtensilsCrossed,
  Home,
  Flame
} from 'lucide-react';
import { useAuth } from '../../../shared/hooks/useAuth';

// Application registry matching AppPicker
const allApps = [
  {
    id: 'CLIENT_TRACKER',
    title: 'Distributor Portal',
    path: '/dashboard',
    icon: Users,
  },
  {
    id: 'EXPENSE_TRACKER',
    title: 'Expense Hub',
    path: '/expenses',
    icon: ReceiptIndianRupee,
  },
  {
    id: 'SHOW_RATER',
    title: 'Show Rater',
    path: '/tv-rater',
    icon: Clapperboard,
  },
  {
    id: 'SOUS_CHEF',
    title: 'Sous Chef',
    path: '/sous-chef/recipes',
    icon: UtensilsCrossed,
  },
  {
    id: 'BOOK_TRACKER',
    title: 'Bookmark’d',
    path: '/book-tracker/calendar',
    icon: BookOpen,
  },
];

const BookNavbar = ({
  onOpenAddBook,
  onOpenQuickLog,
  primaryActionLabel = 'Add Book'
}) => {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const [isAppDropdownOpen, setIsAppDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);

  // Load Cormorant Garamond (Primary Editorial Serif), Spectral, Work Sans & Fira Code
  useEffect(() => {
    const fontLinkId = 'bookmarkd-locked-fonts';
    const fontHref =
      'https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,500;0,600;0,700;1,500;1,600;1,700&family=Fira+Code:wght@500;600;700&family=Spectral:ital,wght@0,600;0,700;1,600;1,700&family=Work+Sans:wght@400;500;600;700&display=swap';
    const existing = document.getElementById(fontLinkId);
    if (!existing) {
      const link = document.createElement('link');
      link.id = fontLinkId;
      link.rel = 'stylesheet';
      link.href = fontHref;
      document.head.appendChild(link);
    } else if (existing.href !== fontHref) {
      existing.href = fontHref;
    }
  }, []);

  const authorizedApps = useMemo(() => {
    const userPermissions = user?.allowedApps || [];
    return allApps.filter((app) => userPermissions.includes(app.id));
  }, [user]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsAppDropdownOpen(false);
      }
    };

    if (isAppDropdownOpen) {
      document.addEventListener('mousedown', handleClickOutside);
      document.addEventListener('touchstart', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('touchstart', handleClickOutside);
    };
  }, [isAppDropdownOpen]);

  // Dark / Light Mode Sync
  const [isDark, setIsDark] = useState(() => {
    return (
      localStorage.theme === 'dark' ||
      localStorage.getItem('app-theme') === 'dark' ||
      (!('theme' in localStorage) &&
        !('app-theme' in localStorage) &&
        window.matchMedia('(prefers-color-scheme: dark)').matches)
    );
  });

  useEffect(() => {
    const root = window.document.documentElement;
    if (isDark) {
      root.classList.add('dark');
      localStorage.setItem('theme', 'dark');
      localStorage.setItem('app-theme', 'dark');
    } else {
      root.classList.remove('dark');
      localStorage.setItem('theme', 'light');
      localStorage.setItem('app-theme', 'light');
    }
  }, [isDark]);

  const toggleTheme = () => setIsDark((prev) => !prev);

  const handleLogout = () => {
    setIsAppDropdownOpen(false);
    logout();
    navigate('/login');
  };

  const handleAppSelect = (path) => {
    setIsAppDropdownOpen(false);
    navigate(path);
  };

  const navItems = [
    { name: 'Calendar', path: '/book-tracker/calendar', icon: CalendarIcon },
    { name: 'Vault', path: '/book-tracker/books', icon: BookOpen },
    { name: 'Stats', path: '/book-tracker/stats', icon: BarChart3 },
  ];

  const userInitials = user?.name
    ? user.name
        .split(' ')
        .map((n) => n[0])
        .join('')
        .slice(0, 2)
        .toUpperCase()
    : 'BM';

  return (
    <>
      {/* ========================================================================= */}
      {/* TOP NAVIGATION BAR (Bookprint Ink + Cormorant Garamond)                  */}
      {/* ========================================================================= */}
      <header
        style={{ fontFamily: "'Cormorant Garamond', Georgia, serif" }}
        className="sticky top-0 z-40 w-full transition-colors duration-300 bg-[#FAF9F6]/95 dark:bg-[#121316]/95 backdrop-blur-md border-b border-zinc-300/90 dark:border-zinc-800 shadow-[0_2px_12px_rgba(0,0,0,0.03)] dark:shadow-[0_4px_20px_rgba(0,0,0,0.5)] select-none"
      >
        <div className="w-full mx-auto px-4 sm:px-6 lg:px-8 2xl:px-16 relative z-10">
          <div className="relative flex justify-between items-center h-[68px]">
            {/* =================================================================== */}
            {/* LEFT: BOOK EMBLEM & LAYERED BOOKMARK-APOSTROPHE WORDMARK            */}
            {/* =================================================================== */}
            <div className="flex items-center shrink-0 min-w-0 z-20">
              <div className="flex items-center gap-3 sm:gap-3.5">
                {/* Book Emblem */}
                <Link
                  to="/book-tracker/calendar"
                  className="group relative flex items-center justify-center w-9 h-9 sm:w-10 sm:h-10 rounded-lg bg-zinc-900 dark:bg-zinc-100 text-[#FAF9F6] dark:text-zinc-950 border border-zinc-950 dark:border-zinc-200 shadow-xs hover:scale-[1.03] active:scale-95 transition-all duration-150 outline-none shrink-0"
                  title="Bookmark’d — Habit Calendar"
                >
                  <BookOpen size={17} strokeWidth={2.1} />
                </Link>

                {/* Wordmark + Workspace Switcher */}
                <div className="flex flex-col sm:flex-row sm:items-center sm:gap-3.5 items-start justify-center">
                  <Link
                    to="/book-tracker/calendar"
                    className="group/brand inline-flex flex-col outline-none py-0.5"
                    title="Bookmark’d — Personal Library & Reading Habit"
                  >
                    <div
                      style={{ fontFamily: "'Cormorant Garamond', Georgia, serif" }}
                      className="inline-flex items-baseline text-[25px] sm:text-[28px] leading-none tracking-[-0.02em]"
                    >
                      <span className="font-bold text-zinc-950 dark:text-zinc-50">
                        Bookmark
                      </span>

                      {/* Chamfered Bookmark Symbol Replacing the Apostrophe (Oxblood Binding) */}
                      <span className="inline-flex items-baseline mx-[1.5px]">
                        <svg
                          viewBox="0 0 16 24"
                          className="w-[11px] sm:w-[13px] h-[16px] sm:h-[18px] self-start mt-[2px] -rotate-10 origin-top overflow-visible shrink-0 transition-transform duration-200 group-hover/brand:-rotate-3"
                          fill="none"
                          aria-hidden="true"
                        >
                          <path
                            d="M2.5 2H10.5L13.5 5V21.5L8 17.2L2.5 21.5V2Z"
                            className="fill-[#7C2D36] dark:fill-[#D97782]"
                          />
                          <path
                            d="M4.5 4.2H9.6L11.5 6.1V17.4L8 14.8L4.5 17.4V4.2Z"
                            className="stroke-[#FAF9F6]/55 dark:stroke-[#240D10]/45"
                            strokeWidth="0.9"
                          />
                        </svg>

                        <span className="italic font-semibold text-[#7C2D36] dark:text-[#D97782] ml-[1px]">
                          d
                        </span>
                      </span>
                    </div>
                  </Link>

                  {/* Hairline Vertical Divider */}
                  <span className="hidden sm:inline-block h-5 w-[1px] bg-zinc-300 dark:bg-zinc-800 select-none" />

                  {/* WORKSPACE SWITCHER DROPDOWN */}
                  <div className="relative mt-0.5 sm:mt-0" ref={dropdownRef}>
                    <button
                      type="button"
                      onClick={() => setIsAppDropdownOpen((prev) => !prev)}
                      style={{ fontFamily: "'Fira Code', monospace" }}
                      className="group/switcher inline-flex items-center gap-1.5 text-[10px] sm:text-[11px] font-semibold uppercase tracking-wider text-zinc-600 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-white px-2 py-1 -mx-2 rounded-md hover:bg-zinc-200/70 dark:hover:bg-zinc-800/70 transition-colors cursor-pointer outline-none"
                      title="Switch Workspace Application"
                      aria-haspopup="true"
                      aria-expanded={isAppDropdownOpen}
                    >
                      <span className="text-zinc-800 dark:text-zinc-200">
                        Book Library
                      </span>
                      <ChevronDown
                        size={11}
                        className={`text-zinc-400 transition-transform duration-150 ${
                          isAppDropdownOpen ? 'rotate-180 text-zinc-950 dark:text-white' : ''
                        }`}
                      />
                    </button>

                    {isAppDropdownOpen && (
                      <div className="absolute left-0 mt-1.5 w-56 rounded-lg bg-[#FAF9F6] dark:bg-[#18191D] border border-zinc-300 dark:border-zinc-700 shadow-xl p-1 z-50 animate-in fade-in zoom-in-95 duration-100">
                        <div
                          style={{ fontFamily: "'Fira Code', monospace" }}
                          className="px-2.5 py-1.5 text-[9px] font-bold tracking-[0.16em] uppercase text-zinc-400 border-b border-zinc-200 dark:border-zinc-800 mb-1 select-none"
                        >
                          Switch Workspace
                        </div>

                        <div className="flex flex-col gap-0.5">
                          {authorizedApps.length === 0 ? (
                            <div className="px-3 py-2 text-center text-xs text-zinc-400">
                              No accessible apps
                            </div>
                          ) : (
                            authorizedApps.map((app) => {
                              const AppIcon = app.icon;
                              const isCurrent =
                                (app.id === 'BOOK_TRACKER' &&
                                  location.pathname.startsWith('/book-tracker')) ||
                                (app.id === 'SHOW_RATER' &&
                                  (location.pathname.startsWith('/tv-rater') ||
                                    location.pathname.startsWith('/shows'))) ||
                                (app.id === 'EXPENSE_TRACKER' &&
                                  location.pathname.startsWith('/expenses')) ||
                                (app.id === 'CLIENT_TRACKER' &&
                                  location.pathname.startsWith('/dashboard')) ||
                                (app.id === 'SOUS_CHEF' &&
                                  location.pathname.startsWith('/sous-chef'));

                              return (
                                <button
                                  key={app.id}
                                  type="button"
                                  onClick={() => handleAppSelect(app.path)}
                                  className={`w-full flex items-center justify-between px-2.5 py-2 rounded-md text-xs transition-colors cursor-pointer outline-none text-left ${
                                    isCurrent
                                      ? 'bg-zinc-900 text-[#FAF9F6] dark:bg-zinc-100 dark:text-zinc-950 font-bold'
                                      : 'text-zinc-700 dark:text-zinc-300 hover:bg-zinc-200/70 dark:hover:bg-zinc-800 font-medium'
                                  }`}
                                >
                                  <div className="flex items-center gap-2.5 min-w-0">
                                    <AppIcon
                                      size={14}
                                      className={
                                        isCurrent
                                          ? 'text-[#FAF9F6] dark:text-zinc-950'
                                          : 'text-zinc-400'
                                      }
                                      strokeWidth={isCurrent ? 2.4 : 2}
                                    />
                                    <span className="truncate">{app.title}</span>
                                  </div>

                                  {isCurrent && (
                                    <Check
                                      size={13}
                                      strokeWidth={2.5}
                                      className="text-[#FAF9F6] dark:text-zinc-950 shrink-0 ml-1.5"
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

            {/* =================================================================== */}
            {/* CENTER: BALANCED NAVIGATION RAIL (Calendar, Vault, Stats)           */}
            {/* =================================================================== */}
            <div className="hidden lg:flex absolute left-1/2 -translate-x-1/2 items-center rounded-lg p-1 z-10 bg-zinc-200/65 dark:bg-[#191A1F] border border-zinc-300 dark:border-zinc-800">
              {navItems.map((item) => {
                const Icon = item.icon;
                const isActive = location.pathname === item.path;

                return (
                  <Link
                    key={item.name}
                    to={item.path}
                    className={`relative flex items-center gap-2 px-4 py-1 rounded-md text-[14px] tracking-wide transition-all outline-none select-none ${
                      isActive
                        ? 'bg-zinc-900 text-[#FAF9F6] dark:bg-zinc-100 dark:text-zinc-950 shadow-2xs font-bold'
                        : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-white hover:bg-white/60 dark:hover:bg-white/5 font-semibold'
                    }`}
                  >
                    <Icon
                      size={14}
                      className={
                        isActive
                          ? 'text-[#FAF9F6] dark:text-zinc-950'
                          : 'text-zinc-500 dark:text-zinc-400'
                      }
                      strokeWidth={isActive ? 2.4 : 2}
                    />
                    <span>{item.name}</span>
                  </Link>
                );
              })}
            </div>

            {/* =================================================================== */}
            {/* RIGHT: ACTIONS, UTILITY DOCK & CIRCULAR USER SYMBOL                 */}
            {/* =================================================================== */}
            <div className="flex items-center gap-2 sm:gap-2.5 shrink-0 z-20">
              {onOpenQuickLog && (
                <button
                  type="button"
                  onClick={onOpenQuickLog}
                  style={{ fontFamily: "'Fira Code', monospace" }}
                  className="hidden md:flex items-center gap-1.5 h-8.5 px-3 rounded-md bg-white hover:bg-zinc-100 dark:bg-[#191A1F] dark:hover:bg-zinc-800 text-zinc-900 dark:text-zinc-100 border border-zinc-300 dark:border-zinc-700 text-[11px] font-semibold uppercase tracking-wider active:translate-y-[1px] transition-all cursor-pointer outline-none shrink-0"
                >
                  <Flame size={13} className="text-zinc-900 dark:text-zinc-100" />
                  <span>Check-In</span>
                </button>
              )}

              {onOpenAddBook && (
                <button
                  type="button"
                  onClick={onOpenAddBook}
                  style={{ fontFamily: "'Fira Code', monospace" }}
                  className="hidden sm:flex items-center gap-1.5 h-8.5 px-3.5 rounded-md bg-zinc-900 hover:bg-zinc-800 dark:bg-zinc-100 dark:hover:bg-white text-[#FAF9F6] dark:text-zinc-950 border border-zinc-950 dark:border-zinc-200 font-bold text-[11px] uppercase tracking-wider active:translate-y-[1px] transition-all cursor-pointer outline-none shrink-0"
                >
                  <Plus size={13} strokeWidth={2.8} />
                  <span>{primaryActionLabel}</span>
                </button>
              )}

              {/* Utility Dock (App Picker & Theme Toggle) */}
              <div className="flex items-center p-0.5 rounded-lg bg-white dark:bg-[#191A1F] border border-zinc-300 dark:border-zinc-800 shrink-0">
                <Link
                  to="/app-picker"
                  className="flex items-center justify-center w-8 h-8 rounded-md text-zinc-600 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors outline-none"
                  aria-label="App Switcher"
                  title="App Switcher"
                >
                  <Home size={15} strokeWidth={2.1} />
                </Link>

                <div className="w-[1px] h-4 bg-zinc-200 dark:bg-zinc-800 mx-0.5" />

                <button
                  type="button"
                  onClick={toggleTheme}
                  className="flex items-center justify-center w-8 h-8 rounded-md text-zinc-600 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors outline-none cursor-pointer"
                  aria-label="Toggle Theme"
                  title={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
                >
                  {isDark ? (
                    <Sun size={15} strokeWidth={2.1} className="text-amber-400" />
                  ) : (
                    <Moon size={15} strokeWidth={2.1} className="text-zinc-800" />
                  )}
                </button>
              </div>

              <div className="hidden sm:block w-[1px] h-5 bg-zinc-300 dark:bg-zinc-800 mx-0.5 shrink-0" />

              {/* Circular User Symbol & Sign Out */}
              <div className="flex items-center gap-2 shrink-0">
                <div
                  style={{ fontFamily: "'Fira Code', monospace" }}
                  className="w-8 h-8 rounded-full bg-zinc-200/80 dark:bg-[#191A1F] text-zinc-900 dark:text-zinc-100 border border-zinc-300 dark:border-zinc-700 flex items-center justify-center font-bold text-xs select-none shadow-2xs"
                  title={user?.name || 'User'}
                >
                  {userInitials}
                </div>

                <button
                  type="button"
                  onClick={handleLogout}
                  className="flex items-center justify-center w-8 h-8 rounded-md text-zinc-500 dark:text-zinc-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-500/10 transition-colors cursor-pointer outline-none"
                  title="Sign Out"
                >
                  <LogOut size={15} />
                </button>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* ========================================================================= */}
      {/* MOBILE / TABLET BOTTOM NAVIGATION BAR                                     */}
      {/* ========================================================================= */}
      <div
        style={{ fontFamily: "'Cormorant Garamond', Georgia, serif" }}
        className="lg:hidden fixed bottom-0 left-0 w-full z-40 pb-[env(safe-area-inset-bottom)] border-t bg-[#FAF9F6]/95 dark:bg-[#121316]/95 border-zinc-300 dark:border-zinc-800 backdrop-blur-xl transition-colors"
      >
        <div className="flex items-center justify-around h-15 px-2 max-w-lg mx-auto">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path;

            return (
              <Link
                key={item.name}
                to={item.path}
                className="relative flex flex-col items-center justify-center w-full h-full gap-1 outline-none select-none"
              >
                {isActive && (
                  <div className="absolute top-0 left-1/2 -translate-x-1/2 w-8 h-[2px] rounded-b-full bg-zinc-900 dark:bg-zinc-100" />
                )}
                <div
                  className={`mt-0.5 transition-colors ${
                    isActive
                      ? 'text-zinc-950 dark:text-white'
                      : 'text-zinc-500 dark:text-zinc-400'
                  }`}
                >
                  <Icon size={17} strokeWidth={isActive ? 2.4 : 2} />
                </div>
                <span
                  className={`text-[10px] tracking-wide ${
                    isActive
                      ? 'text-zinc-950 dark:text-white font-bold'
                      : 'text-zinc-500 dark:text-zinc-400 font-medium'
                  }`}
                >
                  {item.name}
                </span>
              </Link>
            );
          })}

          {onOpenQuickLog && (
            <button
              type="button"
              onClick={onOpenQuickLog}
              className="relative flex flex-col items-center justify-center w-full h-full gap-1 outline-none select-none text-zinc-700 dark:text-zinc-300 cursor-pointer"
            >
              <div className="mt-0.5 p-1 rounded-md border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-[#191A1F] text-zinc-900 dark:text-zinc-100">
                <Flame size={13} strokeWidth={2.4} />
              </div>
              <span className="text-[10px] font-semibold tracking-wide">
                Log
              </span>
            </button>
          )}

          {onOpenAddBook && (
            <button
              type="button"
              onClick={onOpenAddBook}
              className="relative flex flex-col items-center justify-center w-full h-full gap-1 outline-none select-none text-zinc-700 dark:text-zinc-300 cursor-pointer"
            >
              <div className="mt-0.5 p-1 rounded-md bg-zinc-900 dark:bg-zinc-100 text-[#FAF9F6] dark:text-zinc-950">
                <Plus size={13} strokeWidth={2.8} />
              </div>
              <span className="text-[10px] font-semibold tracking-wide">
                Add
              </span>
            </button>
          )}
        </div>
      </div>
    </>
  );
};

export default BookNavbar;