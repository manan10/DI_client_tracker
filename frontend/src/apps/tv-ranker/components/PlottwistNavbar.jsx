import React, { useEffect } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  Clapperboard,
  Home,
  List,
  Film,
  BarChart3,
  Plus,
  LogOut,
  Grid,
} from "lucide-react";
import { useAuth } from "../../../shared/hooks/useAuth";
import { useNavbarActionsContext } from "../../../shared/components/navbar/NavbarActionContext";
import { isStandaloneTarget } from "../../../shared/config/appTarget";

const NAV_ITEMS = [
  { name: "Home", path: "/tv-rater", exact: true, icon: Home },
  { name: "Lists", path: "/tv-rater/lists", icon: List },
  { name: "Catalog", path: "/tv-rater/catalog", icon: Film },
  { name: "Stats", path: "/tv-rater/stats", icon: BarChart3 },
];

const PlottwistNavbar = () => {
  const { user, logout } = useAuth();
  const { actions } = useNavbarActionsContext();
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const id = "plottwist-locked-fonts";
    if (!document.getElementById(id)) {
      const link = document.createElement("link");
      link.id = id;
      link.rel = "stylesheet";
      link.href =
        "https://fonts.googleapis.com/css2?family=Bungee&family=Space+Grotesk:wght@500;600;700&family=Space+Mono:wght@400;700&display=swap";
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
    : "PT";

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

  const sansFont = "'Space Grotesk', sans-serif";
  const monoFont = "'Space Mono', monospace";

  return (
    <>
      <header
        style={{ fontFamily: sansFont }}
        className="sticky top-0 z-40 w-full select-none bg-white/95 backdrop-blur-xl border-b border-slate-200 shadow-[0_2px_16px_rgba(15,23,42,0.06)]"
      >
        {/* Top Accent Line */}
        <div className="h-[2.5px] w-full bg-gradient-to-r from-pink-600 via-rose-500 to-amber-400" />

        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 h-14 sm:h-16 flex items-center justify-between gap-3">
          {/* Left: Brand Lockup */}
          <Link
            to="/tv-rater"
            title="PlotTwist — Screen Vault"
            className="group flex items-center gap-2.5 sm:gap-3 min-w-0 outline-none"
          >
            <div className="w-9 h-9 rounded-lg bg-slate-950 text-pink-400 flex items-center justify-center shadow-xs shrink-0 transition-transform group-hover:scale-105">
              <Clapperboard size={18} strokeWidth={2.3} />
            </div>
            <div className="flex items-center gap-2 min-w-0">
              <div
                style={{ fontFamily: "'Bungee', sans-serif" }}
                className="flex items-baseline leading-none text-base sm:text-lg tracking-[0.02em]"
              >
                <span className="text-slate-950">plot</span>
                <span className="text-pink-600">twist</span>
              </div>
              <div className="hidden xs:flex items-center gap-1 shrink-0 pb-0.5">
                <span className="w-1.5 h-1.5 rounded-full bg-pink-600" />
                <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
                <span className="w-1.5 h-1.5 rounded-full bg-fuchsia-500" />
              </div>
            </div>
          </Link>

          {/* Center: Desktop Nav Rail */}
          <nav
            aria-label="PlotTwist Navigation"
            className="hidden lg:flex items-center gap-1 p-1 rounded-xl bg-slate-100 border border-slate-200/80"
          >
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = isNavActive(item);
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  style={{ fontFamily: monoFont }}
                  className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs tracking-wide transition-all outline-none ${
                    active
                      ? "bg-white text-pink-600 font-bold shadow-2xs border border-slate-200/80"
                      : "text-slate-600 hover:text-slate-950 hover:bg-white/60 font-medium border border-transparent"
                  }`}
                >
                  <Icon
                    size={14}
                    strokeWidth={active ? 2.4 : 2}
                    className={active ? "text-pink-600" : "text-slate-400"}
                  />
                  <span>{item.name}</span>
                </Link>
              );
            })}
          </nav>

          {/* Right: Actions & User */}
          <div className="flex items-center gap-2 shrink-0">
            {actions.onPrimary && (
              <button
                type="button"
                onClick={actions.onPrimary}
                style={{ fontFamily: monoFont }}
                className="hidden lg:inline-flex items-center gap-1.5 h-9 px-3.5 rounded-lg bg-pink-600 hover:bg-pink-700 text-white font-bold text-[11px] uppercase tracking-wider shadow-xs transition-colors cursor-pointer"
              >
                <Plus size={14} strokeWidth={2.8} />
                <span>{actions.primaryLabel || "Add Rating"}</span>
              </button>
            )}

            {!isStandaloneTarget && (
              <Link
                to="/app-picker"
                title="All Applications"
                aria-label="All Applications"
                className="flex items-center justify-center w-8.5 h-8.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200 transition-colors"
              >
                <Grid size={15} />
              </Link>
            )}

            <span
              style={{ fontFamily: monoFont }}
              title={user?.name || "Viewer"}
              className="w-8.5 h-8.5 rounded-full bg-pink-50 text-pink-700 border border-pink-200 flex items-center justify-center text-[11px] font-bold"
            >
              {initials}
            </span>

            <button
              type="button"
              onClick={handleLogout}
              title="Sign Out"
              aria-label="Sign Out"
              className="flex items-center justify-center w-8.5 h-8.5 rounded-lg text-slate-500 hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
            >
              <LogOut size={15} />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Floating + Action Button */}
      {actions.onPrimary && (
        <div className="lg:hidden fixed right-4 bottom-20 mb-[env(safe-area-inset-bottom)] z-50">
          <button
            type="button"
            onClick={actions.onPrimary}
            aria-label={actions.primaryLabel || "Add Rating"}
            className="w-13 h-13 rounded-full bg-pink-600 hover:bg-pink-700 text-white border-2 border-white shadow-[0_8px_24px_rgba(219,39,119,0.38)] flex items-center justify-center cursor-pointer active:scale-95 transition-all"
          >
            <Plus size={22} strokeWidth={2.7} />
          </button>
        </div>
      )}

      {/* Mobile Bottom 4-Tab Bar */}
      <nav
        aria-label="Mobile Navigation"
        className="lg:hidden fixed bottom-0 left-0 w-full z-40 pb-[env(safe-area-inset-bottom)] border-t border-slate-200 bg-white/95 backdrop-blur-xl shadow-[0_-4px_18px_rgba(15,23,42,0.06)]"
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
                  <span className="absolute top-0 left-1/2 -translate-x-1/2 w-10 h-[3px] rounded-b-full bg-pink-600" />
                )}
                <Icon
                  size={18}
                  strokeWidth={active ? 2.4 : 1.9}
                  className={active ? "text-pink-600" : "text-slate-500"}
                />
                <span
                  style={{ fontFamily: monoFont }}
                  className={`text-[10px] tracking-wide ${
                    active ? "text-pink-600 font-bold" : "text-slate-500 font-medium"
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

export default PlottwistNavbar;
