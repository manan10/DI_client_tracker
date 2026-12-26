import React, { useState, useRef, useEffect } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  Home as HomeIcon,
  History,
  PieChart,
  Settings as SettingsIcon,
  LogOut,
  Grid,
  ChevronsUpDown,
} from "lucide-react";
import { useAuth } from "../../../shared/hooks/useAuth";
import { isStandaloneTarget } from "../../../shared/config/appTarget";
import AuthTransitionOverlay from "./AuthTransitionOverlay";

const PRIMARY_NAV = [
  { name: "Home", path: "/expenses", exact: true, icon: HomeIcon },
  { name: "History", path: "/expenses/history", icon: History },
  { name: "Analytics", path: "/expenses/analytics", icon: PieChart },
];

const MOBILE_NAV = [
  ...PRIMARY_NAV,
  { name: "Settings", path: "/expenses/settings", icon: SettingsIcon },
];

const ExpenseTrackerNavbar = () => {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const desktopMenuRef = useRef(null);
  const mobileMenuRef = useRef(null);
  const logoutTimerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (logoutTimerRef.current) {
        clearTimeout(logoutTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    document.body.setAttribute("data-kp-sidebar", "true");
    return () => {
      document.body.removeAttribute("data-kp-sidebar");
    };
  }, []);

  useEffect(() => {
    const handleClickOutside = (e) => {
      const inDesktop = desktopMenuRef.current?.contains(e.target);
      const inMobile = mobileMenuRef.current?.contains(e.target);
      if (!inDesktop && !inMobile) {
        setIsMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const initials = user?.name
    ? user.name
        .trim()
        .split(/\s+/)
        .map((n) => n[0])
        .join("")
        .slice(0, 2)
        .toUpperCase()
    : "KP";

  const handleLogout = () => {
    setIsMenuOpen(false);
    setIsLoggingOut(true);
    logoutTimerRef.current = setTimeout(() => {
      logout();
      navigate("/login");
    }, 700);
  };

  const isNavActive = (item) => {
    if (item.exact) {
      return location.pathname === item.path;
    }
    return location.pathname.startsWith(item.path);
  };

  const renderDesktopNavItem = (item) => {
    const Icon = item.icon;
    const active = isNavActive(item);
    return (
      <Link
        key={item.path}
        to={item.path}
        className={`relative flex items-center gap-3 px-3 py-2 rounded-xl text-[13px] transition-all outline-none ${
          active
            ? "bg-[var(--exp-bg)] text-[var(--exp-ink)] font-bold shadow-[0_1px_2px_rgba(28,25,23,0.05)] ring-1 ring-[var(--exp-border)]"
            : "text-[var(--exp-ink-muted)] hover:text-[var(--exp-ink)] hover:bg-[var(--exp-surface-alt)]/55 font-medium"
        }`}
      >
        {active && (
          <span className="absolute left-0 top-1/2 -translate-y-1/2 w-[3px] h-4 rounded-r-full bg-[var(--exp-accent)]" />
        )}
        <Icon
          size={16}
          strokeWidth={active ? 2.25 : 1.85}
          className={
            active ? "text-[var(--exp-accent)]" : "text-[var(--exp-ink-muted)]"
          }
        />
        <span>{item.name}</span>
      </Link>
    );
  };

  const renderDropdownItems = () => (
    <>
      {!isStandaloneTarget && (
        <Link
          to="/app-picker"
          onClick={() => setIsMenuOpen(false)}
          className="w-full px-3.5 py-2 text-xs font-semibold text-[var(--exp-ink)] hover:bg-[var(--exp-surface-alt)]/60 flex items-center gap-2.5 transition-colors"
        >
          <Grid size={14} className="text-[var(--exp-ink-muted)]" />
          <span>All Applications</span>
        </Link>
      )}
      <button
        type="button"
        onClick={handleLogout}
        className="w-full px-3.5 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-700/10 flex items-center gap-2.5 transition-colors cursor-pointer text-left"
      >
        <LogOut size={14} />
        <span>Sign Out</span>
      </button>
    </>
  );

  return (
    <div style={{ fontFamily: "'Nunito Sans', sans-serif" }}>
      <AuthTransitionOverlay isVisible={isLoggingOut} mode="logout" />
      {/* ================================================================= */}
      {/* DESKTOP SIDEBAR (lg+)                                             */}
      {/* ================================================================= */}
      <aside className="hidden lg:flex fixed inset-y-0 left-0 w-60 z-40 bg-[var(--exp-surface)] border-r border-[var(--exp-border)] flex-col justify-between select-none">
        <div>
          {/* Brand Header */}
          <div className="px-4 pt-6 pb-4">
            <Link
              to="/expenses"
              className="flex items-center gap-3.5 px-1 outline-none group"
            >
              <img
                src="/kharcha-icon-192.png"
                alt="Kharcha Paani"
                className="w-11 h-11 rounded-2xl object-cover shrink-0 ring-1 ring-black/8 shadow-sm transition-transform duration-200 group-hover:scale-[1.03]"
              />
              <div className="min-w-0">
                <span className="block text-[18px] font-black tracking-tight text-[var(--exp-ink)] leading-none truncate">
                  Kharcha Paani
                </span>
                <span className="block text-[10px] font-bold uppercase tracking-[0.14em] text-[var(--exp-accent-text)] mt-1.5 truncate">
                  Household Ledger
                </span>
              </div>
            </Link>
          </div>

          {/* Primary Navigation */}
          <div className="px-3 pt-3 space-y-6">
            <div>
              <p className="px-3 mb-2 text-[10px] font-bold uppercase tracking-[0.11em] text-[var(--exp-ink-muted)]/60">
                Ledger
              </p>
              <nav aria-label="Ledger Navigation" className="space-y-1">
                {PRIMARY_NAV.map(renderDesktopNavItem)}
              </nav>
            </div>

            <div>
              <p className="px-3 mb-2 text-[10px] font-bold uppercase tracking-[0.11em] text-[var(--exp-ink-muted)]/60">
                Workspace
              </p>
              <nav aria-label="Workspace Navigation" className="space-y-1">
                {renderDesktopNavItem({
                  name: "Settings",
                  path: "/expenses/settings",
                  icon: SettingsIcon,
                })}
                {!isStandaloneTarget && (
                  <Link
                    to="/app-picker"
                    className="flex items-center gap-3 px-3 py-2 rounded-xl text-[13px] font-medium text-[var(--exp-ink-muted)] hover:text-[var(--exp-ink)] hover:bg-[var(--exp-surface-alt)]/55 transition-all outline-none"
                  >
                    <Grid
                      size={16}
                      strokeWidth={1.85}
                      className="text-[var(--exp-ink-muted)]"
                    />
                    <span>All Apps</span>
                  </Link>
                )}
              </nav>
            </div>
          </div>
        </div>

        {/* Sidebar Footer: Clean Borderless Profile Row */}
        <div
          className="p-3 border-t border-[var(--exp-border-subtle)]/70 relative"
          ref={desktopMenuRef}
        >
          {isMenuOpen && (
            <div className="hidden lg:block absolute bottom-[calc(100%+6px)] left-3 right-3 bg-[var(--exp-surface)] text-[var(--exp-ink)] border border-[var(--exp-border)] rounded-xl shadow-xl overflow-hidden py-1.5 z-50 animate-in fade-in zoom-in-95 duration-150">
              {renderDropdownItems()}
            </div>
          )}

          <button
            type="button"
            onClick={() => setIsMenuOpen((prev) => !prev)}
            className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-xl hover:bg-[var(--exp-surface-alt)]/65 transition-colors cursor-pointer outline-none text-left"
            aria-label="Account menu"
          >
            <span className="w-8 h-8 rounded-full bg-[var(--exp-ink)] text-[var(--exp-ink-inverse)] flex items-center justify-center text-[11px] font-bold shrink-0 tracking-wide">
              {initials}
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-[13px] font-bold text-[var(--exp-ink)] truncate leading-tight">
                {user?.name || "Member"}
              </p>
              <p className="text-[11px] text-[var(--exp-ink-muted)] truncate leading-tight mt-0.5">
                {user?.username ? `@${user.username}` : "Household Member"}
              </p>
            </div>
            <ChevronsUpDown
              size={14}
              className="text-[var(--exp-ink-muted)]/70 shrink-0"
            />
          </button>
        </div>
      </aside>

      {/* ================================================================= */}
      {/* MOBILE TOP BAR (< lg)                                             */}
      {/* ================================================================= */}
      <header className="lg:hidden sticky top-0 z-40 bg-[var(--exp-bg)]/90 backdrop-blur-md px-5 pt-4 pb-3 flex items-center justify-between gap-3 select-none">
        <Link
          to="/expenses"
          className="flex items-center gap-3 outline-none min-w-0"
        >
          <img
            src="/kharcha-icon-192.png"
            alt="Kharcha Paani"
            className="w-9 h-9 rounded-xl object-cover shrink-0 ring-1 ring-black/8 shadow-sm"
          />
          <span className="text-[17px] font-black tracking-tight text-[var(--exp-ink)] leading-none truncate">
            Kharcha Paani
          </span>
        </Link>

        <div className="relative shrink-0" ref={mobileMenuRef}>
          <button
            type="button"
            onClick={() => setIsMenuOpen((prev) => !prev)}
            className="w-9.5 h-9.5 rounded-full bg-[var(--exp-surface)] border border-[var(--exp-border)] text-[var(--exp-ink)] flex items-center justify-center text-[11px] font-extrabold tracking-wide cursor-pointer touch-manipulation outline-none shadow-xs active:scale-95 transition-transform"
            aria-label="Account menu"
          >
            {initials}
          </button>

          {isMenuOpen && (
            <div className="lg:hidden absolute top-[calc(100%+8px)] right-0 w-52 bg-[var(--exp-surface)] text-[var(--exp-ink)] border border-[var(--exp-border)] rounded-xl shadow-xl overflow-hidden py-1.5 z-50 animate-in fade-in zoom-in-95 duration-150">
              <div className="px-3.5 py-2 border-b border-[var(--exp-border-subtle)]">
                <p className="text-xs font-bold text-[var(--exp-ink)] truncate">
                  {user?.name || "Member"}
                </p>
                {user?.username && (
                  <p className="text-[11px] text-[var(--exp-ink-muted)] truncate">
                    @{user.username}
                  </p>
                )}
              </div>
              {renderDropdownItems()}
            </div>
          )}
        </div>
      </header>

      {/* ================================================================= */}
      {/* MOBILE BOTTOM TAB BAR (< lg)                                      */}
      {/* ================================================================= */}
      <nav
        aria-label="Mobile Navigation"
        className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-[var(--exp-surface)]/95 backdrop-blur-xl border-t border-[var(--exp-border)] shadow-[0_-6px_20px_rgba(28,25,23,0.06)] px-2 pb-[env(safe-area-inset-bottom)] select-none"
      >
        <div className="grid grid-cols-4 h-15">
          {MOBILE_NAV.map((item) => {
            const Icon = item.icon;
            const active = isNavActive(item);
            return (
              <Link
                key={item.path}
                to={item.path}
                className={`relative flex flex-col items-center justify-center gap-1 transition-colors touch-manipulation outline-none ${
                  active
                    ? "text-[var(--exp-accent-text)] font-bold"
                    : "text-[var(--exp-ink-muted)]/75 font-medium hover:text-[var(--exp-ink)]"
                }`}
              >
                {active && (
                  <span className="absolute top-0 w-6 h-[2px] rounded-b-full bg-[var(--exp-accent)]" />
                )}
                <Icon size={20} strokeWidth={active ? 2.25 : 1.75} />
                <span className="text-[10.5px] leading-none">{item.name}</span>
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
};

export default ExpenseTrackerNavbar;
