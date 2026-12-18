import React, { useState, useEffect, useRef } from "react";
import { flushSync } from "react-dom";
import { Link, useLocation } from "react-router-dom";
import { Sun, Moon, Menu, X, ArrowUpRight, LayoutGrid, Lock } from "lucide-react";
import { useAuth } from "../../../shared/hooks/useAuth";
import ScrambleText from "./ScrambleText";
import Logo from "../../../assets/logo_nobrand.png";

const LANGUAGES = [
  { code: "en", label: "English", short: "EN" },
  { code: "hi", label: "हिंदी", short: "हिं" },
  { code: "gu", label: "ગુજરાતી", short: "ગુ" }
];

const NAV_LABELS = {
  en: {
    subtitleDesktop: "Uday Dalal • AMFI-Registered Mutual Fund Distributor (ARN-6217)",
    subtitleMobile: "Uday Dalal • ARN-6217",
    homeLabel: "Home",
    links: [
      { label: "Services", to: "/services" },
      { label: "Blog", to: "/blogs" },
      { label: "Tools", to: "/investor-tools" },
      { label: "About Us", to: "/about-us" },
      { label: "Contact Us", to: "/contact" }
    ]
  },
  hi: {
    subtitleDesktop: "उदय दलाल • AMFI-पंजीकृत म्यूचुअल फंड डिस्ट्रीब्यूटर (ARN-6217)",
    subtitleMobile: "उदय दलाल • ARN-6217",
    homeLabel: "होम",
    links: [
      { label: "सेवाएं", to: "/services" },
      { label: "ब्लॉग्स", to: "/blogs" },
      { label: "टूल्स", to: "/investor-tools" },
      { label: "हमारे बारे में", to: "/about-us" },
      { label: "संपर्क करें", to: "/contact" }
    ]
  },
  gu: {
    subtitleDesktop: "ઉદય દલાલ • AMFI-રજિસ્ટર્ડ મ્યુચ્યુઅલ ફંડ ડિસ્ટ્રિબ્યુટર (ARN-6217)",
    subtitleMobile: "ઉદય દલાલ • ARN-6217",
    homeLabel: "હોમ",
    links: [
      { label: "સેવાઓ", to: "/services" },
      { label: "બ્લોગ્સ", to: "/blogs" },
      { label: "ટૂલ્સ", to: "/investor-tools" },
      { label: "અમારા વિશે", to: "/about-us" },
      { label: "સંપર્ક કરો", to: "/contact" }
    ]
  }
};

const Navbar = ({
  lang = "en",
  setLang,
  showNavLinks = true
}) => {
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const copy = NAV_LABELS[lang] || NAV_LABELS.en;

  const [isDark, setIsDark] = useState(() => {
    if (
      typeof document !== "undefined" &&
      document.documentElement.classList.contains("dark")
    ) {
      return true;
    }
    return (
      localStorage.theme === "dark" ||
      localStorage.getItem("app-theme") === "dark"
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

  // Close mobile drawer and reveal navbar on route change
  useEffect(() => {
    setMobileMenuOpen(false);
    setNavHidden(false);
  }, [location.pathname]);

  const { isAuthenticated } = useAuth();
  const themeBtnRef = useRef(null);
  const lastWipeRef = useRef(null);
  const lastScrollYRef = useRef(0);
  const [navHidden, setNavHidden] = useState(false);

  // Smart sticky: hide on scroll down, reveal immediately on scroll up
  useEffect(() => {
    const handleScroll = () => {
      const currentY = window.scrollY;
      if (mobileMenuOpen || currentY < 48) {
        setNavHidden(false);
        lastScrollYRef.current = currentY;
        return;
      }

      const delta = currentY - lastScrollYRef.current;
      if (Math.abs(delta) < 8) return;

      if (delta > 0 && currentY > 72) {
        setNavHidden(true);
      } else if (delta < 0) {
        setNavHidden(false);
      }
      lastScrollYRef.current = currentY;
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, [mobileMenuOpen]);

  const WIPE_POOL = ["diagonal", "curtain", "grid", "roller", "blurfade"];

  const isPathActive = (to) => location.pathname.startsWith(to);

  const handleToggleTheme = () => {
    const nextDark = !isDark;

    if (
      typeof document === "undefined" ||
      typeof document.startViewTransition !== "function"
    ) {
      setIsDark(nextDark);
      return;
    }

    const candidates = WIPE_POOL.filter((p) => p !== lastWipeRef.current);
    const preset = candidates[Math.floor(Math.random() * candidates.length)];
    lastWipeRef.current = preset;

    const root = window.document.documentElement;
    root.setAttribute("data-wipe-preset", preset);
    root.style.setProperty("--wipe-duration", "1800ms");
    root.classList.add("theme-wipe-active");

    const transition = document.startViewTransition(() => {
      if (nextDark) {
        root.classList.add("dark");
      } else {
        root.classList.remove("dark");
      }
      flushSync(() => {
        setIsDark(nextDark);
      });
    });

    transition.finished.finally(() => {
      root.classList.remove("theme-wipe-active");
    });
  };

  const focusRingClass =
    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700 dark:focus-visible:ring-emerald-400 focus-visible:ring-offset-2 focus-visible:ring-offset-[#FAF9F6] dark:focus-visible:ring-offset-[#09090B]";

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:ital,wght@0,400;0,500;0,600;0,700;1,400&family=Lora:ital,wght@0,500;0,600;0,700;1,400;1,500&display=swap');

        .mayfair-navbar {
          font-family: 'DM Sans', -apple-system, BlinkMacSystemFont, sans-serif;
          font-variant-numeric: lining-nums tabular-nums;
        }
        .mayfair-navbar .font-serif {
          font-family: 'Lora', Georgia, serif;
          font-weight: 600;
          letter-spacing: -0.015em;
          font-variant-numeric: lining-nums;
        }
        .mayfair-navbar .font-sans {
          font-family: 'DM Sans', -apple-system, BlinkMacSystemFont, sans-serif;
          font-variant-numeric: lining-nums tabular-nums;
        }
      `}</style>

      <header
        className={`mayfair-navbar sticky top-0 z-40 w-full bg-[#FAF9F6]/95 dark:bg-[#09090B]/95 backdrop-blur-md border-b border-slate-200/80 dark:border-white/10 transition-[transform,background-color,border-color] duration-220 ease-out ${
          navHidden && !mobileMenuOpen ? "-translate-y-full" : "translate-y-0"
        }`}
      >
        <div className="w-full px-4 sm:px-8 lg:px-12 py-3.5 sm:py-4">
          <div className="flex items-center justify-between gap-3">
            {/* Left: Logo + Clean Firm Wordmark (Links to Public Home) */}
            <Link
              to="/"
              title="Back to Dalal Investments Home"
              className="flex items-center gap-2.5 sm:gap-3.5 min-w-0 text-left group outline-none"
            >
              <img
                id="navbar-brand-logo"
                src={Logo}
                alt="Dalal Investments"
                className="h-8 sm:h-9 w-auto object-contain shrink-0 transition-transform duration-300 group-hover:scale-105"
              />

              <div className="min-w-0">
                <span className="font-serif text-base sm:text-xl text-slate-950 dark:text-white block leading-none group-hover:text-emerald-800 dark:group-hover:text-emerald-400 transition-colors truncate">
                  Dalal Investments
                </span>
                <span className="font-sans text-[10.5px] sm:text-xs text-slate-500 dark:text-zinc-400 mt-1 block truncate">
                  <span className="sm:hidden">
                    <ScrambleText text={copy.subtitleMobile} lang={lang} />
                  </span>
                  <span className="hidden sm:inline">
                    <ScrambleText text={copy.subtitleDesktop} lang={lang} />
                  </span>
                </span>
              </div>
            </Link>

            {/* Right: Desktop Links + Language & Theme Controls + Mobile Drawer Button */}
            <div className="flex items-center gap-3 sm:gap-6 shrink-0">
              {showNavLinks && (
                <nav
                  aria-label="Primary Navigation"
                  className="hidden lg:flex items-center gap-7 font-sans text-[13.5px]"
                >
                  {copy.links.map((item) => {
                    const active = isPathActive(item.to);
                    return (
                      <Link
                        key={item.to}
                        to={item.to}
                        className={`relative py-1 transition-colors whitespace-nowrap ${
                          active
                            ? "font-bold text-slate-950 dark:text-white"
                            : "font-medium text-slate-600 dark:text-zinc-400 hover:text-slate-950 dark:hover:text-white"
                        }`}
                      >
                        <span>
                          <ScrambleText text={item.label} lang={lang} />
                        </span>
                        {active && (
                          <span className="absolute bottom-0 left-0 right-0 h-[1.5px] bg-emerald-800 dark:bg-emerald-400 rounded-full" />
                        )}
                      </Link>
                    );
                  })}
                </nav>
              )}

              {showNavLinks && (
                <div className="hidden lg:block h-4 w-px bg-slate-200 dark:bg-white/10" />
              )}

              {/* Clean Typographic Language Switcher */}
              {typeof setLang === "function" && (
                <div
                  className="inline-flex items-center gap-1.5 sm:gap-2 font-sans text-[11px] sm:text-xs"
                  role="group"
                  aria-label="Language Switcher"
                >
                  {LANGUAGES.map((item, idx) => {
                    const active = lang === item.code;
                    return (
                      <React.Fragment key={item.code}>
                        {idx > 0 && (
                          <span className="text-slate-300 dark:text-zinc-700 select-none">
                            /
                          </span>
                        )}
                        <button
                          type="button"
                          onClick={() => setLang(item.code)}
                          className={`py-0.5 transition-colors cursor-pointer ${
                            active
                              ? "font-bold text-slate-950 dark:text-amber-300 underline underline-offset-4 decoration-emerald-800 dark:decoration-amber-400 decoration-[1.5px]"
                              : "font-medium text-slate-500 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-white"
                          }`}
                        >
                          <span className="sm:hidden">{item.short}</span>
                          <span className="hidden sm:inline">{item.label}</span>
                        </button>
                      </React.Fragment>
                    );
                  })}
                </div>
              )}

              <div className="h-4 w-px bg-slate-200 dark:bg-white/10" />

              {/* Auth-Aware Portal Shortcut */}
              <Link
                to={isAuthenticated ? "/app-picker" : "/login"}
                className={`${
                  showNavLinks ? "hidden sm:inline-flex" : "inline-flex"
                } items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-sans font-medium text-slate-600 dark:text-zinc-300 hover:text-slate-950 dark:hover:text-white bg-white/60 dark:bg-white/[0.03] border border-slate-200/90 dark:border-white/15 hover:border-slate-300 dark:hover:border-white/25 transition-colors shrink-0`}
                title={isAuthenticated ? "Open App Picker" : "Staff Login"}
                aria-label={isAuthenticated ? "Open App Picker" : "Staff Login"}
              >
                {isAuthenticated ? (
                  <LayoutGrid size={13} strokeWidth={1.9} />
                ) : (
                  <Lock size={12.5} strokeWidth={1.9} />
                )}
                <span>{isAuthenticated ? "Workspace" : "Staff Login"}</span>
              </Link>

              {/* Minimal Editorial Theme Toggle (Dark Mode Wipe + Crossfade Icons with Blur) */}
              <button
                ref={themeBtnRef}
                type="button"
                onClick={handleToggleTheme}
                className={`relative p-1.5 rounded-full text-slate-500 dark:text-zinc-400 hover:text-slate-950 dark:hover:text-amber-300 hover:bg-slate-200/50 dark:hover:bg-white/5 active:scale-95 transition-all cursor-pointer shrink-0 ${focusRingClass}`}
                aria-label="Toggle Theme"
                title={isDark ? "Switch to Light Mode" : "Switch to Dark Mode"}
              >
                <span className="relative block w-4 h-4">
                  <Sun
                    size={16}
                    strokeWidth={2}
                    className={`absolute inset-0 transition-all duration-200 ${
                      isDark
                        ? "opacity-100 scale-100 blur-0 rotate-0"
                        : "opacity-0 scale-75 blur-[4px] -rotate-45 pointer-events-none"
                    }`}
                  />
                  <Moon
                    size={16}
                    strokeWidth={2}
                    className={`absolute inset-0 transition-all duration-200 ${
                      !isDark
                        ? "opacity-100 scale-100 blur-0 rotate-0"
                        : "opacity-0 scale-75 blur-[4px] rotate-45 pointer-events-none"
                    }`}
                  />
                </span>
              </button>

              {/* Clean Mobile Menu Trigger (< lg) with Crossfade Icons */}
              {showNavLinks && (
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen((prev) => !prev)}
                  className={`lg:hidden p-1.5 rounded-lg text-slate-800 dark:text-zinc-200 hover:bg-slate-200/60 dark:hover:bg-white/5 active:scale-95 transition-all cursor-pointer shrink-0 ${focusRingClass}`}
                  aria-label="Toggle Navigation Menu"
                  aria-expanded={mobileMenuOpen}
                >
                  <span className="relative block w-5 h-5">
                    <X
                      size={20}
                      strokeWidth={2}
                      className={`absolute inset-0 transition-all duration-200 ${
                        mobileMenuOpen
                          ? "opacity-100 scale-100 blur-0 rotate-0"
                          : "opacity-0 scale-75 blur-[4px] -rotate-45 pointer-events-none"
                      }`}
                    />
                    <Menu
                      size={20}
                      strokeWidth={2}
                      className={`absolute inset-0 transition-all duration-200 ${
                        !mobileMenuOpen
                          ? "opacity-100 scale-100 blur-0 rotate-0"
                          : "opacity-0 scale-75 blur-[4px] rotate-45 pointer-events-none"
                      }`}
                    />
                  </span>
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Origin-Aware Mobile Menu Drawer (< lg): starts at 0.95, 220ms enter, 140ms shorter exit */}
        {showNavLinks && (
          <div
            aria-hidden={!mobileMenuOpen}
            className={`lg:hidden absolute left-0 right-0 top-full w-full border-t border-slate-200/80 dark:border-white/10 bg-[#FAF9F6] dark:bg-[#0B0C10] px-4 sm:px-8 py-4 shadow-lg origin-top-right transition-all ease-out ${
              mobileMenuOpen
                ? "opacity-100 scale-100 translate-y-0 duration-220 pointer-events-auto"
                : "opacity-0 scale-95 -translate-y-1 duration-140 pointer-events-none"
            }`}
          >
            <nav
              aria-label="Mobile Navigation"
              className="flex flex-col divide-y divide-slate-200/70 dark:divide-white/10"
            >
              <Link
                to="/"
                tabIndex={mobileMenuOpen ? 0 : -1}
                className={`py-3 flex items-center justify-between font-serif text-base rounded-md ${focusRingClass} ${
                  location.pathname === "/"
                    ? "text-emerald-800 dark:text-emerald-400"
                    : "text-slate-900 dark:text-zinc-100"
                }`}
              >
                <span>
                  <ScrambleText text={copy.homeLabel} lang={lang} />
                </span>
                <ArrowUpRight size={15} className="text-slate-400" />
              </Link>

              {copy.links.map((item) => {
                const active = isPathActive(item.to);
                return (
                  <Link
                    key={item.to}
                    to={item.to}
                    tabIndex={mobileMenuOpen ? 0 : -1}
                    className={`py-3 flex items-center justify-between font-serif text-base rounded-md ${focusRingClass} ${
                      active
                        ? "text-emerald-800 dark:text-emerald-400"
                        : "text-slate-900 dark:text-zinc-100"
                    }`}
                  >
                    <span>{item.label}</span>
                    <ArrowUpRight
                      size={15}
                      className={
                        active
                          ? "text-emerald-800 dark:text-emerald-400"
                          : "text-slate-400"
                      }
                    />
                  </Link>
                );
              })}

              <Link
                to={isAuthenticated ? "/app-picker" : "/login"}
                tabIndex={mobileMenuOpen ? 0 : -1}
                className={`py-3 flex items-center justify-between font-serif text-base text-slate-700 dark:text-zinc-200 hover:text-slate-950 dark:hover:text-white transition-colors rounded-md ${focusRingClass}`}
              >
                <span className="inline-flex items-center gap-2">
                  {isAuthenticated ? (
                    <LayoutGrid size={15} strokeWidth={1.9} className="text-slate-500 dark:text-zinc-400" />
                  ) : (
                    <Lock size={15} strokeWidth={1.9} className="text-slate-500 dark:text-zinc-400" />
                  )}
                  <span>{isAuthenticated ? "Workspace" : "Staff Login"}</span>
                </span>
                <ArrowUpRight size={15} className="text-slate-400" />
              </Link>
            </nav>
          </div>
        )}
      </header>
    </>
  );
};

export default Navbar;