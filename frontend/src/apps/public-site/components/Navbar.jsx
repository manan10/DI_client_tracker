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
  showNavLinks = true,
  transparentOnTop = false,
  customBg,
  customBorder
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
  const [atTop, setAtTop] = useState(true);

  // Smart sticky: hide on scroll down, reveal immediately on scroll up
  useEffect(() => {
    const handleScroll = () => {
      const currentY = window.scrollY;
      setAtTop(currentY < 24);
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
    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--pub-accent)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--pub-bg)]";

  const onDarkHero = transparentOnTop && atTop && !mobileMenuOpen && isDark;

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
        style={
          !(transparentOnTop && atTop && !mobileMenuOpen) && customBg
            ? { backgroundColor: customBg, borderColor: customBorder }
            : undefined
        }
        className={`mayfair-navbar ${
          transparentOnTop ? "fixed" : "sticky"
        } top-0 left-0 right-0 z-40 w-full transition-[transform,background-color,border-color] duration-220 ease-out ${
          transparentOnTop && atTop && !mobileMenuOpen
            ? "bg-transparent border-b border-transparent"
            : customBg
              ? "backdrop-blur-md border-b"
              : "bg-[var(--pub-bg)]/95 backdrop-blur-md border-b border-[var(--pub-border)]"
        } ${navHidden && !mobileMenuOpen ? "-translate-y-full" : "translate-y-0"}`}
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
                <span className={`font-serif text-base sm:text-xl block leading-none transition-colors truncate ${
                  onDarkHero
                    ? "text-[var(--pub-ink)] group-hover:text-[var(--pub-accent-text)]"
                    : "text-[var(--pub-ink)] group-hover:text-[var(--pub-accent-text)]"
                }`}>
                  Dalal Investments
                </span>
                <span className={`font-sans text-[10.5px] sm:text-xs mt-1 block truncate ${
                  onDarkHero ? "text-[var(--pub-ink-muted)]" : "text-[var(--pub-ink-muted)]"
                }`}>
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
                            ? "font-bold text-[var(--pub-ink)]"
                            : "font-medium text-[var(--pub-ink-muted)] hover:text-[var(--pub-ink)]"
                        }`}
                      >
                        <span>
                          <ScrambleText text={item.label} lang={lang} />
                        </span>
                        {active && (
                          <span className="absolute bottom-0 left-0 right-0 h-[1.5px] bg-[var(--pub-accent-text)] rounded-full" />
                        )}
                      </Link>
                    );
                  })}
                </nav>
              )}

              {showNavLinks && (
                <div className={`hidden lg:block h-4 w-px ${onDarkHero ? "bg-white/20" : "bg-[var(--pub-border)]"}`} />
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
                    const onDarkHero = transparentOnTop && atTop && !mobileMenuOpen && isDark;

  return (
                      <React.Fragment key={item.code}>
                        {idx > 0 && (
                          <span className={`${onDarkHero ? "text-[var(--pub-ink-muted)]/40" : "text-[var(--pub-border-subtle)]"} select-none`}>
                            /
                          </span>
                        )}
                        <button
                          type="button"
                          onClick={() => setLang(item.code)}
                          className={`py-0.5 transition-colors cursor-pointer ${
                            active
                              ? "font-bold text-[var(--pub-ink)] underline underline-offset-4 decoration-[var(--pub-accent-text)] decoration-[1.5px]"
                              : "font-medium text-[var(--pub-ink-muted)] hover:text-[var(--pub-ink)]"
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

              <div className={`h-4 w-px ${onDarkHero ? "bg-white/20" : "bg-[var(--pub-border)]"}`} />

              {/* Quiet Auth-Aware Portal Icon Shortcut */}
              <Link
                to="/workspace"
                className={`${
                  showNavLinks ? "hidden sm:inline-flex" : "inline-flex"
                } items-center justify-center p-1.5 rounded-lg transition-colors shrink-0 ${
                  onDarkHero
                    ? "text-[var(--pub-ink)]/80 hover:text-[var(--pub-ink)] hover:bg-white/10"
                    : "text-[var(--pub-ink-muted)] hover:text-[var(--pub-ink)] hover:bg-[var(--pub-surface-alt)]"
                } ${focusRingClass}`}
                title={isAuthenticated ? "Workspace" : "Staff Login"}
                aria-label={isAuthenticated ? "Workspace" : "Staff Login"}
              >
                {isAuthenticated ? (
                  <LayoutGrid size={15} strokeWidth={1.9} />
                ) : (
                  <Lock size={14.5} strokeWidth={1.9} />
                )}
              </Link>

              {/* Minimal Editorial Theme Toggle (Dark Mode Wipe + Crossfade Icons with Blur) */}
              <button
                ref={themeBtnRef}
                type="button"
                onClick={handleToggleTheme}
                className={`relative p-1.5 rounded-full active:scale-95 transition-all cursor-pointer shrink-0 ${
                  onDarkHero
                    ? "text-[var(--pub-ink)]/80 hover:text-[var(--pub-ink)] hover:bg-white/10"
                    : "text-[var(--pub-ink-muted)] hover:text-[var(--pub-ink)] hover:bg-[var(--pub-surface-alt)]"
                } ${focusRingClass}`}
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
                  className={`lg:hidden p-1.5 rounded-lg active:scale-95 transition-all cursor-pointer shrink-0 ${
                    onDarkHero
                      ? "text-[var(--pub-ink)] hover:bg-white/10"
                      : "text-[var(--pub-ink)] hover:bg-[var(--pub-surface-alt)]"
                  } ${focusRingClass}`}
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
            className={`lg:hidden absolute left-0 right-0 top-full w-full border-t border-[var(--pub-border)] bg-[var(--pub-bg)] px-4 sm:px-8 py-4 shadow-lg origin-top-right transition-all ease-out ${
              mobileMenuOpen
                ? "opacity-100 scale-100 translate-y-0 duration-220 pointer-events-auto"
                : "opacity-0 scale-95 -translate-y-1 duration-140 pointer-events-none"
            }`}
          >
            <nav
              aria-label="Mobile Navigation"
              className="flex flex-col divide-y divide-[var(--pub-border)]"
            >
              <Link
                to="/"
                tabIndex={mobileMenuOpen ? 0 : -1}
                className={`py-3 flex items-center justify-between font-serif text-base rounded-md ${focusRingClass} ${
                  location.pathname === "/"
                    ? "text-[var(--pub-accent-text)]"
                    : "text-[var(--pub-ink)]"
                }`}
              >
                <span>
                  <ScrambleText text={copy.homeLabel} lang={lang} />
                </span>
                <ArrowUpRight size={15} className="text-[var(--pub-ink-muted)]" />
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
                        ? "text-[var(--pub-accent-text)]"
                        : "text-[var(--pub-ink)]"
                    }`}
                  >
                    <span>{item.label}</span>
                    <ArrowUpRight
                      size={15}
                      className={
                        active
                          ? "text-[var(--pub-accent-text)]"
                          : "text-[var(--pub-ink-muted)]"
                      }
                    />
                  </Link>
                );
              })}

              <Link
                to="/workspace"
                tabIndex={mobileMenuOpen ? 0 : -1}
                className={`py-3 flex items-center justify-between font-serif text-base text-[var(--pub-ink-muted)] hover:text-[var(--pub-ink)] transition-colors rounded-md ${focusRingClass}`}
              >
                <span className="inline-flex items-center gap-2">
                  {isAuthenticated ? (
                    <LayoutGrid size={15} strokeWidth={1.9} className="text-[var(--pub-ink-muted)]" />
                  ) : (
                    <Lock size={15} strokeWidth={1.9} className="text-[var(--pub-ink-muted)]" />
                  )}
                  <span>{isAuthenticated ? "Workspace" : "Staff Login"}</span>
                </span>
                <ArrowUpRight size={15} className="text-[var(--pub-ink-muted)]" />
              </Link>
            </nav>
          </div>
        )}
      </header>
    </>
  );
};

export default Navbar;