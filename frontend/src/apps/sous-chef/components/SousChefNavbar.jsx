import React, { useCallback, useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Plus,
  LogOut,
  Grid,
  ChevronDown,
} from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "../../../shared/hooks/useAuth";
import { useNavbarActionsContext } from "../../../shared/components/navbar/NavbarActionContext";
import { isStandaloneTarget } from "../../../shared/config/appTarget";
import "../styles/theme.css";
import "../styles/font.css";

const ACCOUNT_MENU_ID = "sous-chef-account-menu";

const FOCUS_RING =
  "focus-visible:outline-2 focus-visible:outline-[var(--chef-ink)] focus-visible:outline-offset-2";

const SousChefNavbar = () => {
  const { user, logout } = useAuth();
  const { actions } = useNavbarActionsContext();
  const navigate = useNavigate();

  const [menuOpen, setMenuOpen] = useState(false);
  const [confirmSignOut, setConfirmSignOut] = useState(false);
  const [isSigningOut, setIsSigningOut] = useState(false);
  const menuRef = useRef(null);
  const triggerRef = useRef(null);
  const cancelBtnRef = useRef(null);

  const displayName = user?.name?.trim() || "Chef";
  const initials = user?.name?.trim()
    ? user.name
        .trim()
        .split(/\s+/)
        .map((n) => n[0])
        .join("")
        .slice(0, 2)
        .toUpperCase()
    : "SC";

  const closeMenu = useCallback(({ restoreFocus = false } = {}) => {
    setMenuOpen(false);
    setConfirmSignOut(false);
    if (restoreFocus) {
      requestAnimationFrame(() => triggerRef.current?.focus());
    }
  }, []);

  useEffect(() => {
    if (!menuOpen) return;

    const frame = requestAnimationFrame(() => {
      const firstItem = menuRef.current?.querySelector('[role="menuitem"]');
      firstItem?.focus();
    });

    const handlePointerDown = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        closeMenu();
      }
    };

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        event.preventDefault();
        closeMenu({ restoreFocus: true });
        return;
      }

      const items = Array.from(
        menuRef.current?.querySelectorAll('[role="menuitem"]') || []
      );
      if (!items.length) return;

      const currentIndex = items.indexOf(document.activeElement);
      if (event.key === "ArrowDown") {
        event.preventDefault();
        items[(currentIndex + 1) % items.length]?.focus();
      } else if (event.key === "ArrowUp") {
        event.preventDefault();
        items[(currentIndex - 1 + items.length) % items.length]?.focus();
      } else if (event.key === "Home") {
        event.preventDefault();
        items[0]?.focus();
      } else if (event.key === "End") {
        event.preventDefault();
        items[items.length - 1]?.focus();
      }
    };

    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("touchstart", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      cancelAnimationFrame(frame);
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("touchstart", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [menuOpen, closeMenu]);

  useEffect(() => {
    if (!confirmSignOut) return;
    const frame = requestAnimationFrame(() => cancelBtnRef.current?.focus());
    return () => cancelAnimationFrame(frame);
  }, [confirmSignOut]);

  const handleMenuBlur = (event) => {
    if (menuRef.current && !menuRef.current.contains(event.relatedTarget)) {
      closeMenu();
    }
  };

  const handleConfirmLogout = async () => {
    if (isSigningOut) return;
    setIsSigningOut(true);
    try {
      await logout();
      closeMenu();
      toast.success("Signed out");
      navigate("/login");
    } catch {
      toast.error("Could not sign out. Please try again.");
    } finally {
      setIsSigningOut(false);
    }
  };

  return (
    <>
      <header
        style={{ fontFamily: '"Familjen Grotesk", system-ui, sans-serif' }}
        className="sticky top-0 z-40 w-full bg-[var(--chef-bg)]/95 backdrop-blur-md border-b border-[var(--chef-border-subtle)]"
      >
        <nav
          aria-label="Sous Chef navigation"
          className="w-full max-w-[120rem] mx-auto px-3.5 sm:px-8 lg:px-12 2xl:px-16 min-h-[60px] sm:min-h-[68px] py-2 flex items-center justify-between gap-3"
        >
          {/* Left: Auth-matched Editorial Brand Lockup */}
          <div className="flex items-center min-w-0">
            <Link
              to="/sous-chef/recipes"
              title="Sous Chef — Shahi Rasoi"
              className={`group flex items-center gap-2.5 sm:gap-3 min-w-0 rounded-[0.48em] ${FOCUS_RING}`}
            >
              <img
                src="/souschef-icon-192.png"
                alt=""
                aria-hidden="true"
                className="w-9 h-9 sm:w-10 sm:h-10 rounded-[0.48em] object-cover shrink-0 border border-[var(--chef-border)] shadow-sm transition-transform duration-200 group-hover:scale-[1.03]"
              />
              <div className="flex flex-col min-w-0">
                <span
                  style={{
                    fontFamily: '"Bricolage Grotesque", system-ui, sans-serif',
                    fontWeight: 575,
                    letterSpacing: "-0.03em",
                  }}
                  className="text-[20px] sm:text-[23px] leading-none text-[var(--chef-ink)] truncate"
                >
                  Sous Chef
                </span>
                <span className="text-[11px] font-semibold text-[var(--chef-accent-text)] tracking-wide leading-tight mt-0.5 truncate">
                  Shahi Rasoi · शाही रसोई
                </span>
              </div>
            </Link>
          </div>

          {/* Right: Primary Action & Account Controls */}
          <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
            {actions.onPrimary && (
              <button
                type="button"
                onClick={actions.onPrimary}
                className={`hidden sm:inline-flex items-center justify-center gap-1.5 h-10 px-4 rounded-[0.48em] bg-[var(--chef-ink)] hover:bg-[var(--chef-accent-hover)] text-[var(--chef-bg)] text-[13.5px] font-semibold transition-all duration-200 cursor-pointer active:scale-[0.98] ${FOCUS_RING}`}
              >
                <Plus size={15} strokeWidth={2.3} aria-hidden="true" />
                <span>{actions.primaryLabel || "Add Recipe"}</span>
              </button>
            )}

            {!isStandaloneTarget && (
              <Link
                to="/app-picker"
                title="All Applications"
                aria-label="All Applications"
                className={`flex items-center justify-center w-11 h-11 sm:w-10 sm:h-10 rounded-[0.48em] bg-[var(--chef-surface)] hover:bg-[var(--chef-surface-warm)] text-[var(--chef-ink)] border border-[var(--chef-border)] transition-colors ${FOCUS_RING}`}
              >
                <Grid size={16} aria-hidden="true" />
              </Link>
            )}

            {/* Account Menu Trigger & Popover */}
            <div className="relative" ref={menuRef} onBlur={handleMenuBlur}>
              <button
                ref={triggerRef}
                type="button"
                onClick={() =>
                  menuOpen ? closeMenu({ restoreFocus: true }) : setMenuOpen(true)
                }
                aria-haspopup="menu"
                aria-expanded={menuOpen}
                aria-controls={ACCOUNT_MENU_ID}
                aria-label={`Account menu for ${displayName}`}
                title={displayName}
                className={`h-11 min-w-11 px-2.5 sm:h-10 sm:min-w-10 sm:px-3 rounded-[0.48em] bg-[var(--chef-surface-warm)] hover:bg-[var(--chef-surface-warm-hover)] text-[var(--chef-ink)] border border-[var(--chef-border)] flex items-center justify-center gap-1.5 text-[13px] font-semibold select-none transition-colors cursor-pointer ${FOCUS_RING}`}
              >
                <span>{initials}</span>
                <ChevronDown
                  size={13}
                  aria-hidden="true"
                  className={`text-[var(--chef-ink-muted)] transition-transform duration-150 ${
                    menuOpen ? "rotate-180" : ""
                  }`}
                />
              </button>

              {menuOpen && (
                <div
                  id={ACCOUNT_MENU_ID}
                  role="menu"
                  aria-label="Account options"
                  className="absolute right-0 mt-2 w-60 rounded-[0.75em] overflow-hidden bg-[var(--chef-surface)] border border-[var(--chef-border-subtle)] shadow-[0_18px_42px_rgba(18,14,12,0.14)] z-50"
                >
                  <div className="px-4 py-3 border-b border-[var(--chef-border-subtle)] bg-[var(--chef-surface-warm)]/70">
                    <p className="text-[13px] font-semibold text-[var(--chef-ink)] truncate">
                      {displayName}
                    </p>
                    {user?.email && (
                      <p className="text-[12px] text-[var(--chef-ink-muted)] truncate mt-0.5">
                        {user.email}
                      </p>
                    )}
                  </div>

                  <div className={!confirmSignOut ? "py-1" : "pt-1"}>
                    {!confirmSignOut ? (
                      <button
                        type="button"
                        role="menuitem"
                        onClick={() => setConfirmSignOut(true)}
                        className={`w-full flex items-center gap-2.5 min-h-11 sm:min-h-10 px-4 py-2 text-[13.5px] font-medium text-[#9A3412] hover:bg-[#FDF2EC] transition-colors cursor-pointer text-left ${FOCUS_RING}`}
                      >
                        <LogOut size={15} aria-hidden="true" />
                        <span>Sign Out</span>
                      </button>
                    ) : (
                      <div className="px-4 py-3 bg-[#FDF2EC] border-t border-[#9A3412]/20">
                        <p className="text-[12.5px] font-semibold text-[#7C2D12] mb-2.5">
                          Sign out of Sous Chef?
                        </p>
                        <div className="flex items-center gap-2.5">
                          <button
                            type="button"
                            disabled={isSigningOut}
                            onClick={handleConfirmLogout}
                            className={`flex-1 h-11 sm:h-9 rounded-[0.48em] bg-[#9A3412] hover:bg-[#7C2D12] disabled:opacity-60 text-[var(--chef-bg)] text-[13px] font-semibold transition-colors cursor-pointer ${FOCUS_RING}`}
                          >
                            {isSigningOut ? "Signing out…" : "Sign Out"}
                          </button>
                          <button
                            ref={cancelBtnRef}
                            type="button"
                            disabled={isSigningOut}
                            onClick={() => setConfirmSignOut(false)}
                            className={`flex-1 h-11 sm:h-9 rounded-[0.48em] bg-[var(--chef-surface)] hover:bg-[var(--chef-surface-warm)] disabled:opacity-60 text-[var(--chef-ink)] border border-[var(--chef-border)] text-[13px] font-medium transition-colors cursor-pointer ${FOCUS_RING}`}
                          >
                            Cancel
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </nav>
      </header>

      {/* Mobile Floating Action Button */}
      {actions.onPrimary && !menuOpen && (
        <div
          style={{ fontFamily: '"Familjen Grotesk", system-ui, sans-serif' }}
          className="sm:hidden fixed right-4 bottom-[calc(1.25rem+env(safe-area-inset-bottom))] z-30"
        >
          <button
            type="button"
            onClick={actions.onPrimary}
            aria-label={actions.primaryLabel || "Add Recipe"}
            className={`h-12 px-4 rounded-[0.48em] bg-[var(--chef-ink)] hover:bg-[var(--chef-accent-hover)] text-[var(--chef-bg)] border-2 border-[var(--chef-bg)] shadow-[0_10px_28px_rgba(18,14,12,0.28)] flex items-center gap-2 text-[14px] font-semibold cursor-pointer active:scale-[0.97] transition-all ${FOCUS_RING}`}
          >
            <Plus size={17} strokeWidth={2.3} aria-hidden="true" />
            <span>{actions.primaryLabel || "Add Recipe"}</span>
          </button>
        </div>
      )}
    </>
  );
};

export default SousChefNavbar;
