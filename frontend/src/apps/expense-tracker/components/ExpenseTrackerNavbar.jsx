import React, { useEffect } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  ReceiptIndianRupee,
  Home as HomeIcon,
  History,
  PieChart,
  Settings as SettingsIcon,
  LogOut,
  Grid,
} from "lucide-react";
import { useAuth } from "../../../shared/hooks/useAuth";
import { isStandaloneTarget } from "../../../shared/config/appTarget";

const NAV_ITEMS = [
  { name: "Home", path: "/expenses", exact: true, icon: HomeIcon },
  { name: "History", path: "/expenses/history", icon: History },
  { name: "Analytics", path: "/expenses/analytics", icon: PieChart },
  { name: "Settings", path: "/expenses/settings", icon: SettingsIcon },
];

const ExpenseTrackerNavbar = () => {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const id = "kharcha-paani-sage-fonts";
    if (!document.getElementById(id)) {
      const link = document.createElement("link");
      link.id = id;
      link.rel = "stylesheet";
      link.href =
        "https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@500;600;700&family=Lora:wght@600;700&family=Nunito+Sans:wght@400;500;600;700&display=swap";
      document.head.appendChild(link);
    }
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
    logout();
    navigate("/login");
  };

  const isNavActive = (item) => {
    if (item.exact) {
      return location.pathname === item.path;
    }
    return location.pathname.startsWith(item.path);
  };

  const bodyFont = "'Nunito Sans', sans-serif";
  const serifFont = "'Lora', serif";
  const monoFont = "'IBM Plex Mono', monospace";

  return (
    <>
      <header
        style={{ fontFamily: bodyFont }}
        className="sticky top-0 z-40 w-full select-none bg-[#FAF9F6]/95 backdrop-blur-xl border-b border-stone-200/90 text-stone-900 shadow-[0_1px_4px_rgba(28,25,23,0.05)]"
      >
        {/* Household Sage Top Accent */}
        <div className="h-[2.5px] w-full bg-gradient-to-r from-emerald-700 via-emerald-600 to-stone-800" />

        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 h-14 sm:h-16 flex items-center justify-between gap-3">
          {/* Left: Brand Lockup */}
          <Link
            to="/expenses"
            title="Kharcha Paani — Household Ledger"
            className="group flex items-center gap-2.5 sm:gap-3 min-w-0 outline-none"
          >
            <div className="w-9 h-9 rounded-xl bg-emerald-700 text-white flex items-center justify-center shadow-xs shrink-0 transition-transform group-hover:scale-105">
              <ReceiptIndianRupee size={18} strokeWidth={2.2} />
            </div>
            <div className="flex flex-col leading-none min-w-0">
              <span
                style={{ fontFamily: serifFont }}
                className="text-[17px] sm:text-[19px] font-bold tracking-tight text-stone-900 truncate"
              >
                Kharcha Paani
              </span>
              <span
                style={{ fontFamily: monoFont }}
                className="text-[8.5px] uppercase tracking-[0.2em] text-emerald-700 font-semibold mt-1"
              >
                Household Ledger
              </span>
            </div>
          </Link>

          {/* Center: Desktop Nav Rail */}
          <nav
            aria-label="Kharcha Paani Navigation"
            className="hidden lg:flex items-center gap-1 p-1 rounded-xl bg-stone-200/70 border border-stone-200/90"
          >
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = isNavActive(item);
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  className={`flex items-center gap-2 px-4 py-1.5 rounded-lg text-xs tracking-wide transition-all outline-none ${
                    active
                      ? "bg-white text-emerald-800 font-bold shadow-2xs"
                      : "text-stone-600 hover:text-stone-950 hover:bg-white/50 font-semibold"
                  }`}
                >
                  <Icon
                    size={15}
                    strokeWidth={active ? 2.4 : 2}
                    className={active ? "text-emerald-700" : "text-stone-500"}
                  />
                  <span>{item.name}</span>
                </Link>
              );
            })}
          </nav>

          {/* Right: App Picker (when internal) + User + Logout */}
          <div className="flex items-center gap-2 shrink-0">
            {!isStandaloneTarget && (
              <Link
                to="/app-picker"
                title="All Applications"
                aria-label="All Applications"
                className="flex items-center justify-center w-8.5 h-8.5 rounded-lg bg-stone-200/70 hover:bg-stone-200 text-stone-700 border border-stone-300/70 transition-colors"
              >
                <Grid size={15} />
              </Link>
            )}

            <span
              style={{ fontFamily: serifFont }}
              title={user?.name || "Member"}
              className="w-8.5 h-8.5 rounded-full bg-emerald-700/12 text-emerald-800 border border-emerald-700/25 flex items-center justify-center text-xs font-bold"
            >
              {initials}
            </span>

            <button
              type="button"
              onClick={handleLogout}
              title="Sign Out"
              aria-label="Sign Out"
              className="flex items-center justify-center w-8.5 h-8.5 rounded-lg text-stone-500 hover:text-rose-700 hover:bg-rose-50 transition-colors cursor-pointer"
            >
              <LogOut size={15} />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Bottom 4-Tab Bar */}
      <nav
        aria-label="Mobile Navigation"
        style={{ fontFamily: bodyFont }}
        className="lg:hidden fixed bottom-0 left-0 w-full z-40 pb-[env(safe-area-inset-bottom)] border-t border-stone-200 bg-[#FAF9F6]/95 backdrop-blur-xl shadow-[0_-4px_18px_rgba(28,25,23,0.06)]"
      >
        <div className="flex items-center justify-around h-15 px-2 max-w-lg mx-auto">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = isNavActive(item);
            return (
              <Link
                key={item.path}
                to={item.path}
                className="relative flex flex-col items-center justify-center w-full h-full gap-1 outline-none select-none"
              >
                {active && (
                  <span className="absolute top-0 left-1/2 -translate-x-1/2 w-10 h-[3px] rounded-b-full bg-emerald-700" />
                )}
                <Icon
                  size={18}
                  strokeWidth={active ? 2.4 : 1.9}
                  className={active ? "text-emerald-700" : "text-stone-500"}
                />
                <span
                  className={`text-[10.5px] tracking-wide ${
                    active
                      ? "text-emerald-800 font-bold"
                      : "text-stone-500 font-medium"
                  }`}
                >
                  {item.name}
                </span>
              </Link>
            );
          })}
        </div>
      </nav>
    </>
  );
};

export default ExpenseTrackerNavbar;
