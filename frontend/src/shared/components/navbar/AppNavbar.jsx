import React, { useState, useEffect, useRef, useMemo } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Sun, Moon, LogOut, ChevronDown, Check, Menu, Home, Globe } from "lucide-react";
import { useAuth } from "../../hooks/useAuth";
import { isStandaloneTarget } from "../../config/appTarget";
import { triggerAppLaunch } from "../AppLaunchSplash";
import {
  ALL_APPS,
  NAVBAR_CONFIGS,
  isAppRouteActive,
} from "./navbarConfig";
import { useNavbarActionsContext } from "./NavbarActionContext";

/**
 * Shared application navbar driven by per-app theme & slot configuration.
 * Preserves each app's exact visual identity while centralizing auth,
 * workspace switching, theme persistence, and navigation logic.
 */
const AppNavbar = ({ appId }) => {
  const config = NAVBAR_CONFIGS[appId];
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const { actions } = useNavbarActionsContext();

  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isAppDropdownOpen, setIsAppDropdownOpen] = useState(false);
  const [isProfileMenuOpen, setIsProfileMenuOpen] = useState(false);
  const dropdownRef = useRef(null);
  const profileMenuRef = useRef(null);

  // Load app-specific Google Fonts if configured
  useEffect(() => {
    if (!config?.fonts?.href) return;
    const { id, href } = config.fonts;
    const existing = document.getElementById(id);
    if (!existing) {
      const link = document.createElement("link");
      link.id = id;
      link.rel = "stylesheet";
      link.href = href;
      document.head.appendChild(link);
    } else if (existing.href !== href) {
      existing.href = href;
    }
  }, [config]);

  // Filter apps strictly based on user.allowedApps permissions
  const authorizedApps = useMemo(() => {
    const userPermissions = user?.allowedApps || [];
    return ALL_APPS.filter((app) => userPermissions.includes(app.id));
  }, [user]);

  // Close app dropdown on outside clicks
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

  // Dark / Light Mode Sync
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
        !("app-theme" in localStorage) &&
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

  // Keep theme icon synced if toggled elsewhere (e.g. Settings page)
  useEffect(() => {
    const root = document.documentElement;
    const observer = new MutationObserver(() => {
      const domIsDark = root.classList.contains("dark");
      setIsDark((prev) => (prev !== domIsDark ? domIsDark : prev));
    });
    observer.observe(root, { attributes: true, attributeFilter: ["class"] });
    return () => observer.disconnect();
  }, []);

  if (!config) return null;

  const { classes, emblemLink, wordmarkLink } = config;
  const navItems = config.getNavItems
    ? config.getNavItems(user)
    : config.navItems || [];
  const mainMobileItems = config.mobileMaxItems
    ? navItems.slice(0, config.mobileMaxItems)
    : navItems;
  const moreMobileItems = config.mobileMaxItems
    ? navItems.slice(config.mobileMaxItems)
    : [];
  const HeaderTag = config.headerTag || "header";
  const UtilityHomeIcon = config.utilityHomeIcon;
  const ExtraUtilityIcon = config.extraUtilityLink?.icon;

  const handleLogout = () => {
    setIsMenuOpen(false);
    setIsAppDropdownOpen(false);
    setIsProfileMenuOpen(false);
    triggerAppLaunch({
      id: "LOGOUT",
      title: "Dalal Investments",
      path: "/login",
      replace: true,
      onBeforeNavigate: logout
    });
  };

  const handleAppSelect = (app) => {
    setIsAppDropdownOpen(false);
    if (app.id === appId) {
      navigate(app.path);
      return;
    }
    triggerAppLaunch(app);
  };

  const handleOpenAppPicker = (e) => {
    e.preventDefault();
    setIsMenuOpen(false);
    setIsAppDropdownOpen(false);
    setIsProfileMenuOpen(false);
    triggerAppLaunch({
      id: "APP_PICKER",
      title: "Dalal Investments",
      path: "/app-picker"
    });
  };

  const toggleDropdown = () => setIsAppDropdownOpen((prev) => !prev);

  const userInitials = user?.name
    ? config.initialsMode === "single"
      ? user.name.charAt(0).toUpperCase()
      : user.name
          .split(" ")
          .map((n) => n[0])
          .join("")
          .slice(0, 2)
          .toUpperCase()
    : config.defaultInitials || "U";

  const renderDropdownMenu = () => (
    <div className={classes.dropdownMenu}>
      <div
        style={classes.dropdownHeaderStyle}
        className={classes.dropdownHeader}
      >
        Switch Workspace
      </div>

      <div className="flex flex-col gap-0.5">
        {authorizedApps.length === 0 ? (
          <div className="px-3 py-2 text-center text-xs text-stone-400">
            No accessible apps
          </div>
        ) : (
          authorizedApps.map((app) => {
            const AppIcon = app.icon;
            const isCurrent = isAppRouteActive(app.id, location.pathname);

            return (
              <button
                key={app.id}
                type="button"
                onClick={() => handleAppSelect(app)}
                className={`${classes.dropdownItemBase} ${
                  isCurrent
                    ? classes.dropdownItemActive
                    : classes.dropdownItemInactive
                }`}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <AppIcon
                    size={14}
                    className={
                      isCurrent
                        ? classes.dropdownIconActive
                        : classes.dropdownIconInactive
                    }
                    strokeWidth={isCurrent ? 2.4 : 2}
                  />
                  <span className="truncate">{app.title}</span>
                </div>

                {isCurrent && (
                  <Check
                    size={13}
                    strokeWidth={2.5}
                    className={classes.dropdownCheck}
                  />
                )}
              </button>
            );
          })
        )}
      </div>
    </div>
  );

  return (
    <>
      {config.inlineStyleCss && <style>{config.inlineStyleCss}</style>}

      {/* TOP NAVIGATION BAR */}
      <HeaderTag style={config.fonts?.bodyStyle} className={classes.header}>
        {classes.horizonLine && <div className={classes.horizonLine} />}

        <div className={classes.container}>
          <div className={classes.innerRow}>
            {/* LEFT: EMBLEM, WORDMARK & WORKSPACE SWITCHER */}
            <div className="flex items-center min-w-0 z-20">
              <div className={classes.leftGroup}>
                <Link
                  id="app-navbar-brand-emblem"
                  to={emblemLink.to}
                  className={emblemLink.className}
                  aria-label={emblemLink.ariaLabel}
                  title={emblemLink.title}
                >
                  {emblemLink.content}
                </Link>

                {config.mobileBrandTogglesDropdown ? (
                  <div className={classes.brandStack} ref={dropdownRef}>
                    {config.renderMobileBrandButton?.(
                      isAppDropdownOpen,
                      toggleDropdown
                    )}

                    <Link
                      to={wordmarkLink.to}
                      className={wordmarkLink.className}
                      title={wordmarkLink.title}
                    >
                      {wordmarkLink.content}
                    </Link>

                    {!isStandaloneTarget && (
                      <>
                        <span className={classes.brandDivider}>|</span>

                        <button
                          type="button"
                          onClick={toggleDropdown}
                          className={classes.switcherButton}
                          title="Switch Workspace Application"
                          aria-haspopup="true"
                          aria-expanded={isAppDropdownOpen}
                        >
                          <span className={classes.switcherLabelClass}>
                            {config.switcherLabel}
                          </span>
                          <ChevronDown
                            size={classes.switcherChevronSize || 11}
                            className={`${classes.switcherChevronBase} ${
                              isAppDropdownOpen
                                ? classes.switcherChevronOpen
                                : ""
                            }`}
                          />
                        </button>

                        {isAppDropdownOpen && renderDropdownMenu()}
                      </>
                    )}
                  </div>
                ) : (
                  <div className={classes.brandStack}>
                    <Link
                      to={wordmarkLink.to}
                      className={wordmarkLink.className}
                      title={wordmarkLink.title}
                    >
                      {wordmarkLink.content}
                    </Link>

                    {!isStandaloneTarget && (
                      <>
                        <span className={classes.brandDivider}>
                          {classes.brandDividerEmpty ? "" : "|"}
                        </span>

                        <div
                          className={classes.switcherWrapper}
                          ref={dropdownRef}
                        >
                          <button
                            type="button"
                            onClick={toggleDropdown}
                            style={classes.switcherButtonStyle}
                            className={classes.switcherButton}
                            title="Switch Workspace Application"
                            aria-haspopup="true"
                            aria-expanded={isAppDropdownOpen}
                          >
                            <span className={classes.switcherLabelClass}>
                              {config.switcherLabel}
                            </span>
                            <ChevronDown
                              size={classes.switcherChevronSize || 11}
                              className={`${classes.switcherChevronBase} ${
                                isAppDropdownOpen
                                  ? classes.switcherChevronOpen
                                  : ""
                              }`}
                            />
                          </button>

                          {isAppDropdownOpen && renderDropdownMenu()}
                        </div>
                      </>
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* CENTER: DESKTOP NAVIGATION RAIL */}
            {navItems.length > 0 && (
              <div className={classes.centerRail}>
                {navItems.map((item) => {
                  const Icon = item.icon;
                  const isActive = location.pathname === item.path;

                  return (
                    <Link
                      key={item.name}
                      to={item.path}
                      className={`${classes.centerItemBase} ${
                        isActive
                          ? classes.centerItemActive
                          : classes.centerItemInactive
                      }`}
                    >
                      <Icon
                        size={classes.centerIconSize || 15}
                        className={
                          isActive
                            ? classes.centerIconActive
                            : classes.centerIconInactive
                        }
                        strokeWidth={isActive ? 2.4 : 2}
                      />
                      <span>{item.name}</span>
                    </Link>
                  );
                })}
              </div>
            )}

            {/* RIGHT: ACTIONS, UTILITY DOCK & USER PROFILE */}
            <div className={classes.rightGroup}>
              {config.hasMobileCompactControls && (
                <div
                  className="flex sm:hidden items-center gap-2 relative"
                  ref={profileMenuRef}
                >
                  <button
                    type="button"
                    onClick={() => setIsDark((prev) => !prev)}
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

                      {!isStandaloneTarget && (
                        <>
                          <Link
                            to="/app-picker"
                            onClick={handleOpenAppPicker}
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
                        </>
                      )}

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
              )}

              {actions.onSecondary &&
                config.renderDesktopSecondaryAction?.(
                  actions.onSecondary,
                  actions.secondaryLabel
                )}

              {actions.onPrimary &&
                config.renderDesktopPrimaryAction?.(
                  actions.onPrimary,
                  actions.primaryLabel
                )}

              <div className={classes.utilityDock}>
                {!isStandaloneTarget && (
                  <>
                    <Link
                      to="/app-picker"
                      onClick={handleOpenAppPicker}
                      className={classes.utilityButton}
                      aria-label="App Switcher"
                      title="App Switcher"
                    >
                      <UtilityHomeIcon
                        size={config.utilityIconSize || 15}
                        strokeWidth={2.2}
                      />
                    </Link>

                    {config.extraUtilityLink && ExtraUtilityIcon && (
                      <div className={classes.utilityDivider} />
                    )}
                  </>
                )}

                {config.extraUtilityLink && ExtraUtilityIcon && (
                    <Link
                      to={config.extraUtilityLink.to}
                      target={config.extraUtilityLink.target}
                      rel={config.extraUtilityLink.rel}
                      className={classes.utilityButton}
                      aria-label={config.extraUtilityLink.ariaLabel}
                      title={config.extraUtilityLink.title}
                    >
                      <ExtraUtilityIcon
                        size={config.utilityIconSize || 15}
                        strokeWidth={2.2}
                      />
                    </Link>
                )}

                <div className={classes.utilityDivider} />

                <button
                  type="button"
                  onClick={() => setIsDark((prev) => !prev)}
                  className={`${classes.utilityButton} cursor-pointer`}
                  aria-label="Toggle Theme"
                  title={
                    isDark ? "Switch to Light Mode" : "Switch to Dark Mode"
                  }
                >
                  {config.renderThemeIcons ? (
                    config.renderThemeIcons(isDark)
                  ) : isDark ? (
                    <Sun
                      size={config.utilityIconSize || 15}
                      strokeWidth={2.2}
                    />
                  ) : (
                    <Moon
                      size={config.utilityIconSize || 15}
                      strokeWidth={2.2}
                    />
                  )}
                </button>
              </div>

              <div className={classes.rightDivider} />

              <div className={classes.profileGroup}>
                <div
                  style={config.fonts?.avatarStyle}
                  className={classes.avatar}
                  title={user?.name || "User"}
                >
                  {userInitials}
                </div>

                <button
                  type="button"
                  onClick={handleLogout}
                  className={classes.logoutButton}
                  title="Sign Out"
                >
                  <LogOut size={config.logoutIconSize || 15} />
                </button>
              </div>
            </div>
          </div>
        </div>
      </HeaderTag>

      {/* MOBILE BOTTOM NAVIGATION BAR */}
      {navItems.length > 0 && (
        <div style={config.fonts?.bodyStyle} className={classes.mobileBar}>
          <div className={classes.mobileBarInner}>
            {mainMobileItems.map((item) => {
              const Icon = item.icon;
              const isActive = location.pathname === item.path;

              return (
                <Link
                  key={item.name}
                  to={item.path}
                  className={classes.mobileItemLink}
                >
                  {isActive && <div className={classes.mobileActiveIndicator} />}
                  <div
                    className={`mt-0.5 transition-colors ${
                      isActive
                        ? classes.mobileIconActive
                        : classes.mobileIconInactive
                    }`}
                  >
                    <Icon
                      size={classes.mobileIconSize || 18}
                      strokeWidth={isActive ? 2.4 : 2}
                    />
                  </div>
                  <span
                    className={`text-[10px] tracking-wide ${
                      isActive
                        ? classes.mobileLabelActive
                        : classes.mobileLabelInactive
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

            {actions.onSecondary &&
              config.renderMobileSecondaryAction?.(actions.onSecondary)}

            {actions.onPrimary &&
              config.renderMobilePrimaryAction?.(actions.onPrimary)}
          </div>
        </div>
      )}

      {/* MOBILE "MORE" BOTTOM SHEET */}
      {isMenuOpen && moreMobileItems.length > 0 && (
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

export default AppNavbar;
