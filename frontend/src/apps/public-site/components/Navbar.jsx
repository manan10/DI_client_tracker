import React, { useState, useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import { Sun, Moon, Menu, X, ArrowUpRight, LayoutGrid, Lock } from "lucide-react";
import { useAuth } from "../../../shared/hooks/useAuth";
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

  // Close mobile drawer on route change
  useEffect(() => {
    setMobileMenuOpen(false);
  }, [location.pathname]);

  const { isAuthenticated } = useAuth();

  const isPathActive = (to) => location.pathname.startsWith(to);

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

      <header className="mayfair-navbar sticky top-0 z-40 w-full bg-[#FAF9F6]/95 dark:bg-[#09090B]/95 backdrop-blur-md border-b border-slate-200/80 dark:border-white/10 transition-colors duration-300">
        <div className="w-full px-4 sm:px-8 lg:px-12 py-3.5 sm:py-4">
          <div className="flex items-center justify-between gap-3">
            {/* Left: Logo + Clean Firm Wordmark (Links to Public Home) */}
            <Link
              to="/"
              title="Back to Dalal Investments Home"
              className="flex items-center gap-2.5 sm:gap-3.5 min-w-0 text-left group outline-none"
            >
              <img
                src={Logo}
                alt="Dalal Investments"
                className="h-8 sm:h-9 w-auto object-contain shrink-0 transition-transform duration-300 group-hover:scale-105"
              />

              <div className="min-w-0">
                <span className="font-serif text-base sm:text-xl text-slate-950 dark:text-white block leading-none group-hover:text-emerald-800 dark:group-hover:text-emerald-400 transition-colors truncate">
                  Dalal Investments
                </span>
                <span className="font-sans text-[10.5px] sm:text-xs text-slate-500 dark:text-zinc-400 mt-1 block truncate">
                  <span className="sm:hidden">{copy.subtitleMobile}</span>
                  <span className="hidden sm:inline">{copy.subtitleDesktop}</span>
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
                        <span>{item.label}</span>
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

              {/* Minimal Editorial Theme Toggle */}
              <button
                type="button"
                onClick={() => setIsDark(!isDark)}
                className="p-1.5 rounded-full text-slate-500 dark:text-zinc-400 hover:text-slate-950 dark:hover:text-amber-300 hover:bg-slate-200/50 dark:hover:bg-white/5 transition-colors cursor-pointer shrink-0"
                aria-label="Toggle Theme"
                title={isDark ? "Switch to Light Mode" : "Switch to Dark Mode"}
              >
                {isDark ? (
                  <Sun size={16} strokeWidth={2} />
                ) : (
                  <Moon size={16} strokeWidth={2} />
                )}
              </button>

              {/* Clean Mobile Menu Trigger (< lg) */}
              {showNavLinks && (
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen((prev) => !prev)}
                  className="lg:hidden p-1.5 rounded-lg text-slate-800 dark:text-zinc-200 hover:bg-slate-200/60 dark:hover:bg-white/5 transition-colors cursor-pointer shrink-0"
                  aria-label="Toggle Navigation Menu"
                  aria-expanded={mobileMenuOpen}
                >
                  {mobileMenuOpen ? (
                    <X size={20} strokeWidth={2} />
                  ) : (
                    <Menu size={20} strokeWidth={2} />
                  )}
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Clean Collapsible Mobile Menu Drawer (< lg) */}
        {showNavLinks && mobileMenuOpen && (
          <div className="lg:hidden w-full border-t border-slate-200/80 dark:border-white/10 bg-[#FAF9F6] dark:bg-[#0B0C10] px-4 sm:px-8 py-4 shadow-lg">
            <nav
              aria-label="Mobile Navigation"
              className="flex flex-col divide-y divide-slate-200/70 dark:divide-white/10"
            >
              <Link
                to="/"
                className={`py-3 flex items-center justify-between font-serif text-base ${
                  location.pathname === "/"
                    ? "text-emerald-800 dark:text-emerald-400"
                    : "text-slate-900 dark:text-zinc-100"
                }`}
              >
                <span>{copy.homeLabel}</span>
                <ArrowUpRight size={15} className="text-slate-400" />
              </Link>

              {copy.links.map((item) => {
                const active = isPathActive(item.to);
                return (
                  <Link
                    key={item.to}
                    to={item.to}
                    className={`py-3 flex items-center justify-between font-serif text-base ${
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
                className="py-3 flex items-center justify-between font-serif text-base text-slate-700 dark:text-zinc-200 hover:text-slate-950 dark:hover:text-white transition-colors"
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