import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { UtensilsCrossed, Plus, LogOut, Grid } from "lucide-react";
import { useAuth } from "../../../shared/hooks/useAuth";
import { useNavbarActionsContext } from "../../../shared/components/navbar/NavbarActionContext";
import { isStandaloneTarget } from "../../../shared/config/appTarget";

const SousChefNavbar = () => {
  const { user, logout } = useAuth();
  const { actions } = useNavbarActionsContext();
  const navigate = useNavigate();

  const initials = user?.name
    ? user.name
        .trim()
        .split(/\s+/)
        .map((n) => n[0])
        .join("")
        .slice(0, 2)
        .toUpperCase()
    : "SC";

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <>
      <header className="sticky top-0 z-40 w-full select-none bg-[#FAF9F6]/95 backdrop-blur-xl border-b border-stone-200 shadow-[0_2px_14px_rgba(28,25,23,0.05)]">
        {/* Warm Amber Top Accent */}
        <div className="h-[2.5px] w-full bg-gradient-to-r from-amber-600 via-amber-500 to-stone-900" />

        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 h-14 sm:h-16 flex items-center justify-between gap-3">
          {/* Left: Culinary Brand Lockup */}
          <Link
            to="/sous-chef/recipes"
            title="Sous Chef — Shahi Rasoi"
            className="group flex items-center gap-2.5 sm:gap-3 min-w-0 outline-none"
          >
            <div className="w-9 h-9 rounded-lg bg-[#1C1917] text-amber-400 flex items-center justify-center shadow-xs shrink-0 transition-transform group-hover:scale-105">
              <UtensilsCrossed size={17} strokeWidth={2.2} />
            </div>
            <div className="flex flex-col leading-none min-w-0">
              <div className="flex items-center gap-1.5">
                <span className="text-[16px] sm:text-[18px] font-black tracking-[0.12em] uppercase text-[#1C1917]">
                  SOUS CHEF
                </span>
                <span className="text-amber-600 text-xs">✦</span>
              </div>
              <span className="text-[8px] font-mono uppercase tracking-[0.24em] text-amber-800/80 font-bold mt-1">
                शाही रसोई • Est. 2026
              </span>
            </div>
          </Link>

          {/* Right: Primary Action & User */}
          <div className="flex items-center gap-2 shrink-0">
            {actions.onPrimary && (
              <button
                type="button"
                onClick={actions.onPrimary}
                className="hidden sm:inline-flex items-center gap-1.5 h-9 px-3.5 rounded-lg bg-[#1C1917] hover:bg-stone-800 text-amber-300 font-bold text-xs tracking-wide shadow-xs transition-colors cursor-pointer"
              >
                <Plus size={14} strokeWidth={2.8} />
                <span>{actions.primaryLabel || "Add Recipe"}</span>
              </button>
            )}

            {!isStandaloneTarget && (
              <Link
                to="/app-picker"
                title="All Applications"
                aria-label="All Applications"
                className="flex items-center justify-center w-8.5 h-8.5 rounded-lg bg-stone-100 hover:bg-stone-200 text-stone-700 border border-stone-200 transition-colors"
              >
                <Grid size={15} />
              </Link>
            )}

            <span
              title={user?.name || "Chef"}
              className="w-8.5 h-8.5 rounded-full bg-amber-100 text-amber-900 border border-amber-300/80 flex items-center justify-center font-mono text-[11px] font-bold"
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

      {/* Mobile Floating + Action Button */}
      {actions.onPrimary && (
        <div className="sm:hidden fixed right-4 bottom-6 mb-[env(safe-area-inset-bottom)] z-50">
          <button
            type="button"
            onClick={actions.onPrimary}
            aria-label={actions.primaryLabel || "Add Recipe"}
            className="w-13 h-13 rounded-full bg-[#1C1917] hover:bg-stone-800 text-amber-400 border-2 border-[#FAF9F6] shadow-[0_8px_24px_rgba(28,25,23,0.3)] flex items-center justify-center cursor-pointer active:scale-95 transition-all"
          >
            <Plus size={22} strokeWidth={2.7} />
          </button>
        </div>
      )}
    </>
  );
};

export default SousChefNavbar;
