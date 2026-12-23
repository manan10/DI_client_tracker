import React, { useState, useEffect, useRef } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  BookOpen,
  Calendar as CalendarIcon,
  Feather,
  BarChart3,
  Plus,
  Flame,
  LogOut,
  Home,
} from "lucide-react";
import { useAuth } from "../../../shared/hooks/useAuth";
import { useNavbarActionsContext } from "../../../shared/components/navbar/NavbarActionContext";
import { isStandaloneTarget } from "../../../shared/config/appTarget";

const NAV_ITEMS = [
  {
    num: "I",
    name: "Calendar",
    path: "/book-tracker/calendar",
    icon: CalendarIcon,
  },
  {
    num: "II",
    name: "Library",
    path: "/book-tracker/books",
    icon: BookOpen,
  },
  {
    num: "III",
    name: "Journal",
    path: "/book-tracker/journal",
    icon: Feather,
  },
  {
    num: "IV",
    name: "Stats",
    path: "/book-tracker/stats",
    icon: BarChart3,
  },
];

const BookTrackerNavbar = () => {
  const { user, logout } = useAuth();
  const { actions } = useNavbarActionsContext();
  const location = useLocation();
  const navigate = useNavigate();

  const [isFabOpen, setIsFabOpen] = useState(false);
  const fabRef = useRef(null);

  useEffect(() => {
    const id = "bookmarkd-locked-fonts";
    if (!document.getElementById(id)) {
      const link = document.createElement("link");
      link.id = id;
      link.rel = "stylesheet";
      link.href =
        "https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,500;0,600;0,700;1,500;1,600;1,700&family=Fira+Code:wght@500;600;700&family=Spectral:ital,wght@0,600;0,700;1,600;1,700&family=Work+Sans:wght@400;500;600;700&display=swap";
      document.head.appendChild(link);
    }
  }, []);

  // Close mobile FAB menu on route change or outside tap
  useEffect(() => {
    setIsFabOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (!isFabOpen) return;
    const handleOutside = (e) => {
      if (fabRef.current && !fabRef.current.contains(e.target)) {
        setIsFabOpen(false);
      }
    };
    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("touchstart", handleOutside);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("touchstart", handleOutside);
    };
  }, [isFabOpen]);

  const initials = user?.name
    ? user.name
        .trim()
        .split(/\s+/)
        .map((n) => n[0])
        .join("")
        .slice(0, 2)
        .toUpperCase()
    : "BM";

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const hasAnyMobileAction = Boolean(actions.onPrimary || actions.onSecondary);
  const hasBothMobileActions = Boolean(actions.onPrimary && actions.onSecondary);

  const handleFabClick = () => {
    if (hasBothMobileActions) {
      setIsFabOpen((prev) => !prev);
    } else if (actions.onPrimary) {
      actions.onPrimary();
    } else if (actions.onSecondary) {
      actions.onSecondary();
    }
  };

  const titleFont = "'Cormorant Garamond', Georgia, serif";
  const monoFont = "'Fira Code', monospace";

  return (
    <>
      {/* ===================================================================== */}
      {/* DESKTOP & MOBILE TOP MASTHEAD (Oxblood Burgundy Cover + Cream Strip) */}
      {/* ===================================================================== */}
      <header
        style={{ fontFamily: titleFont }}
        className="sticky top-0 z-40 w-full select-none shadow-[0_4px_18px_rgba(42,31,24,0.12)]"
      >
        {/* Row 1: Oxblood Burgundy Masthead */}
        <div className="w-full bg-[#7C2D36] text-[#FAF6EC] border-b border-[#5A1E25]">
          <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 h-14 sm:h-15 flex items-center justify-between gap-4">
            {/* Left: Avatar + Wordmark */}
            <Link
              to="/book-tracker/calendar"
              title="Bookmark’d — Habit Calendar"
              className="group flex items-center gap-3 min-w-0 outline-none"
            >
              <img
                src="/bookmarkd-avatar.jpg"
                alt="Bookmark'd Avatar"
                className="w-9 h-9 rounded-full object-cover border-2 border-[#FCF8EE]/85 shadow-xs shrink-0 transition-transform group-hover:scale-105"
              />
              <div className="flex items-baseline gap-2.5 min-w-0">
                <div className="inline-flex items-baseline text-[24px] sm:text-[28px] leading-none tracking-[-0.02em]">
                  <span className="font-bold text-[#FAF6EC]">Bookmark</span>
                  <span className="inline-flex items-baseline mx-[0.5px]">
                    <svg
                      viewBox="0 0 16 24"
                      className="w-[10px] sm:w-[11px] h-[14px] sm:h-[16px] self-start mt-[2px] -rotate-6 origin-top overflow-visible shrink-0 transition-transform duration-200 group-hover:rotate-0"
                      fill="none"
                      aria-hidden="true"
                    >
                      <path
                        d="M2.5 2H10.5L13.5 5V21.5L8 17.2L2.5 21.5V2Z"
                        className="fill-[#FAF6EC]"
                      />
                      <path
                        d="M4.5 4.2H9.6L11.5 6.1V17.4L8 14.8L4.5 17.4V4.2Z"
                        className="stroke-[#7C2D36]/60"
                        strokeWidth="1"
                      />
                    </svg>
                    <span className="italic font-semibold text-[#FCF8EE] ml-[0.5px]">
                      d
                    </span>
                  </span>
                </div>
                <span
                  style={{ fontFamily: monoFont }}
                  className="hidden sm:inline-block text-[9.5px] uppercase tracking-[0.22em] text-[#FCF8EE]/75 border-l border-[#FAF6EC]/25 pl-2.5"
                >
                  by MD
                </span>
              </div>
            </Link>

            {/* Right: Desktop Actions & Reader Profile */}
            <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
              {actions.onSecondary && (
                <button
                  type="button"
                  onClick={actions.onSecondary}
                  style={{ fontFamily: monoFont }}
                  className="hidden md:inline-flex items-center gap-1.5 h-8.5 px-3 rounded-lg bg-[#63222A] hover:bg-[#521B22] text-[#FAF6EC] border border-[#FAF6EC]/25 text-[11px] font-bold uppercase tracking-wider transition-colors cursor-pointer"
                >
                  <Flame size={13} className="text-[#FCF8EE]" />
                  <span>{actions.secondaryLabel || "Check-In"}</span>
                </button>
              )}

              {actions.onPrimary && (
                <button
                  type="button"
                  onClick={actions.onPrimary}
                  style={{ fontFamily: monoFont }}
                  className="hidden lg:inline-flex items-center gap-1.5 h-8.5 px-3.5 rounded-lg bg-[#FCF8EE] hover:bg-[#EFE6D5] text-[#7C2D36] font-bold text-[11px] uppercase tracking-wider shadow-xs transition-colors cursor-pointer"
                >
                  <Plus size={13} strokeWidth={2.8} />
                  <span>{actions.primaryLabel || "Add Book"}</span>
                </button>
              )}

              {!isStandaloneTarget && (
                <Link
                  to="/app-picker"
                  title="All Applications"
                  aria-label="All Applications"
                  className="flex items-center justify-center w-8.5 h-8.5 rounded-lg bg-[#63222A] hover:bg-[#521B22] text-[#FAF6EC] border border-[#FAF6EC]/20 transition-colors"
                >
                  <Home size={15} />
                </Link>
              )}

              <div className="hidden sm:block w-px h-5 bg-[#FAF6EC]/20 mx-0.5" />

              <span
                style={{ fontFamily: monoFont }}
                title={user?.name || "Reader"}
                className="w-8 h-8 rounded-full bg-[#FCF8EE] text-[#7C2D36] flex items-center justify-center text-[11px] font-bold shadow-2xs"
              >
                {initials}
              </span>

              <button
                type="button"
                onClick={handleLogout}
                title="Sign Out"
                aria-label="Sign Out"
                className="flex items-center justify-center w-8 h-8 rounded-lg text-[#FAF6EC]/80 hover:text-white hover:bg-[#63222A] transition-colors cursor-pointer"
              >
                <LogOut size={15} />
              </button>
            </div>
          </div>
        </div>

        {/* Row 2 (Desktop): Warm Cream Chapter Index Bar */}
        <nav
          aria-label="Bookmark'd Chapters"
          className="hidden lg:block w-full bg-[#FCF8EE]/95 backdrop-blur-md border-b border-[#D8CBB6]"
        >
          <div className="max-w-[1440px] mx-auto px-8 flex items-center justify-center gap-8 h-10.5">
            {NAV_ITEMS.map(({ num, name, path, icon: Icon }) => {
              const active = location.pathname.startsWith(path);
              return (
                <Link
                  key={path}
                  to={path}
                  className={`relative h-full inline-flex items-center gap-2 px-2 text-[15px] tracking-wide transition-colors outline-none ${
                    active
                      ? "text-[#7C2D36] font-bold"
                      : "text-[#6B5A4C] hover:text-[#2A1F18] font-medium"
                  }`}
                >
                  <span
                    style={{ fontFamily: monoFont }}
                    className={`text-[10px] ${
                      active ? "text-[#7C2D36]" : "text-[#9B8B78]"
                    }`}
                  >
                    {num}.
                  </span>
                  <Icon
                    size={14}
                    strokeWidth={active ? 2.4 : 1.9}
                    className={active ? "text-[#7C2D36]" : "text-[#8C7A68]"}
                  />
                  <span>{name}</span>
                  {active && (
                    <span className="absolute bottom-0 inset-x-0 h-[3px] rounded-t-full bg-[#7C2D36]" />
                  )}
                </Link>
              );
            })}
          </div>
        </nav>
      </header>

      {/* ===================================================================== */}
      {/* MOBILE: Floating + Action Button (Speed-Dial when Log + Add exist)   */}
      {/* ===================================================================== */}
      {hasAnyMobileAction && (
        <div
          ref={fabRef}
          className="lg:hidden fixed right-4 bottom-19 mb-[env(safe-area-inset-bottom)] z-50 flex flex-col items-end gap-2.5"
        >
          {isFabOpen && hasBothMobileActions && (
            <div className="flex flex-col items-end gap-2 animate-in fade-in slide-in-from-bottom-2 duration-150">
              <button
                type="button"
                onClick={() => {
                  setIsFabOpen(false);
                  actions.onSecondary();
                }}
                style={{ fontFamily: monoFont }}
                className="inline-flex items-center gap-2 px-3.5 py-2.5 rounded-full bg-[#FCF8EE] text-[#7C2D36] border border-[#D8CBB6] shadow-lg text-xs font-bold uppercase tracking-wider cursor-pointer active:scale-95 transition-transform"
              >
                <Flame size={14} />
                <span>{actions.secondaryLabel || "Log Reading"}</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setIsFabOpen(false);
                  actions.onPrimary();
                }}
                style={{ fontFamily: monoFont }}
                className="inline-flex items-center gap-2 px-3.5 py-2.5 rounded-full bg-[#7C2D36] text-[#FAF6EC] border border-[#5A1E25] shadow-lg text-xs font-bold uppercase tracking-wider cursor-pointer active:scale-95 transition-transform"
              >
                <Plus size={14} strokeWidth={2.7} />
                <span>{actions.primaryLabel || "Add Book"}</span>
              </button>
            </div>
          )}

          <button
            type="button"
            onClick={handleFabClick}
            aria-label={
              hasBothMobileActions
                ? "Quick Actions"
                : actions.primaryLabel || "Add Book"
            }
            aria-expanded={hasBothMobileActions ? isFabOpen : undefined}
            className="w-13 h-13 rounded-full bg-[#7C2D36] hover:bg-[#63222A] text-[#FAF6EC] border-2 border-[#FCF8EE] shadow-[0_8px_24px_rgba(42,31,24,0.35)] flex items-center justify-center cursor-pointer active:scale-95 transition-all"
          >
            <Plus
              size={22}
              strokeWidth={2.6}
              className={`transition-transform duration-200 ${
                isFabOpen ? "rotate-45" : ""
              }`}
            />
          </button>
        </div>
      )}

      {/* ===================================================================== */}
      {/* MOBILE: Clean 4-Tab Bottom Navigation Bar                             */}
      {/* ===================================================================== */}
      <nav
        aria-label="Mobile Navigation"
        className="lg:hidden fixed bottom-0 left-0 w-full z-40 pb-[env(safe-area-inset-bottom)] border-t border-[#D8CBB6] bg-[#FCF8EE]/95 backdrop-blur-xl shadow-[0_-4px_18px_rgba(42,31,24,0.08)]"
      >
        <div className="flex items-center justify-around h-15 px-2 max-w-lg mx-auto">
          {NAV_ITEMS.map(({ name, path, icon: Icon }) => {
            const active = location.pathname.startsWith(path);
            return (
              <Link
                key={path}
                to={path}
                className="relative flex flex-col items-center justify-center w-full h-full gap-1 outline-none select-none"
              >
                {active && (
                  <span className="absolute top-0 left-1/2 -translate-x-1/2 w-10 h-[3px] rounded-b-full bg-[#7C2D36]" />
                )}
                <Icon
                  size={18}
                  strokeWidth={active ? 2.4 : 1.9}
                  className={active ? "text-[#7C2D36]" : "text-[#786656]"}
                />
                <span
                  className={`text-[10.5px] tracking-wide ${
                    active
                      ? "text-[#7C2D36] font-bold"
                      : "text-[#786656] font-medium"
                  }`}
                >
                  {name}
                </span>
              </Link>
            );
          })}
        </div>
      </nav>
    </>
  );
};

export default BookTrackerNavbar;
