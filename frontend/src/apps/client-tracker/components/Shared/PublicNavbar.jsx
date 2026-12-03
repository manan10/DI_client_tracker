import React, { useState, useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import {
  BookOpen,
  Sun,
  Moon,
  PhoneCall,
  Globe,
  Building2
} from "lucide-react";
import Logo from "../../../../assets/logo_nobrand.png";

const LANGUAGES = [
  { code: "en", label: "English", short: "EN" },
  { code: "hi", label: "हिंदी", short: "हिं" },
  { code: "gu", label: "ગુજરાતી", short: "ગુ" }
];

const PublicNavbar = ({
  lang = "en",
  setLang,
  subtitle = "Uday Ashokbhai Dalal",
  showNavLinks = true
}) => {
  const location = useLocation();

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

  const isBlogsActive = location.pathname.startsWith("/blogs");
  const isAboutUsActive = location.pathname.startsWith("/about-us");

  const whatsappConnectUrl = `https://wa.me/919898065499?text=${encodeURIComponent(
    "Hello Udaybhai, I visited Dalal Investments and would like to connect."
  )}`;

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Sora:wght@400;500;600;700;800&display=swap');
        .pub-navbar-sora,
        .pub-navbar-sora *:not(.font-serif):not(.font-mono) {
          font-family: 'Sora', -apple-system, BlinkMacSystemFont, sans-serif;
        }
      `}</style>

      {/* ========================================= */}
      {/* TOP NAVIGATION BAR (Desktop & Mobile Top) */}
      {/* ========================================= */}
      <header className="pub-navbar-sora sticky top-0 z-40 w-full bg-[#1B202C]/95 dark:bg-gradient-to-b dark:from-[#121216]/95 dark:to-[#09090B]/95 backdrop-blur-2xl border-b border-white/[0.06] dark:border-white/[0.1] text-slate-100 shadow-md dark:shadow-[inset_0_1px_0_0_rgba(255,255,255,0.06),0_10px_30px_rgba(0,0,0,0.75)] transition-all duration-300">
        {/* Subtle Horizon Line matching internal Navbar */}
        <div className="absolute bottom-0 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-amber-400/35 to-sky-400/35 pointer-events-none" />

        <div className="w-full max-w-[1840px] mx-auto px-3 sm:px-6 lg:px-8 2xl:px-14">
          <div className="relative flex justify-between items-center h-[68px] sm:h-[72px] gap-2">
            {/* LEFT: LOGO, DALAL INVESTMENTS WORDMARK & CRISP SUBTITLE */}
            <Link
              to="/blogs"
              className="group flex items-center gap-2 sm:gap-3 min-w-0 outline-none z-20"
            >
              <img
                src={Logo}
                alt="Dalal Investments"
                className="h-7.5 sm:h-9 w-auto transition-transform duration-300 group-hover:scale-105 shrink-0"
              />

              <div className="flex flex-col text-left min-w-0">
                <span className="font-serif font-bold text-[13.5px] sm:text-base text-white tracking-tight leading-none truncate">
                  Dalal Investments
                </span>

                <div className="flex items-center gap-1.5 mt-1 sm:mt-1.5 min-w-0">
                  <div className="hidden sm:block h-[1.5px] w-7 bg-gradient-to-r from-amber-400 to-sky-400 shrink-0" />
                  <span className="text-[9.5px] sm:text-[11px] font-medium tracking-wide text-slate-400 truncate">
                    <span className="sm:hidden">Uday Dalal • ARN-6217</span>
                    <span className="hidden sm:inline">
                      {subtitle} • ARN-6217
                    </span>
                  </span>
                </div>
              </div>
            </Link>

            {/* CENTER: FIXED TACTILE DECK RAIL (DESKTOP) */}
            {showNavLinks && (
              <nav
                className="hidden lg:flex absolute left-1/2 -translate-x-1/2 items-center rounded-xl p-1 shadow-inner z-10 bg-[#151923]/90 dark:bg-[#09090B]/95 border border-white/[0.08] dark:border-white/[0.11] backdrop-blur-md"
                aria-label="Public Navigation"
              >
                <Link
                  to="/blogs"
                  className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs tracking-tight whitespace-nowrap transition-all border ${
                    isBlogsActive
                      ? "bg-[#232A3B] dark:bg-gradient-to-b dark:from-[#1E1E24] dark:to-[#15151A] text-white border-sky-400/40 shadow-[0_4px_14px_-4px_rgba(14,165,233,0.25)] font-semibold"
                      : "text-slate-400 hover:text-white hover:bg-white/[0.04] border-transparent font-normal"
                  }`}
                >
                  <BookOpen
                    size={15}
                    className={
                      isBlogsActive ? "text-sky-400" : "text-slate-400"
                    }
                  />
                  <span>Blogs</span>
                </Link>

                <Link
                  to="/about-us"
                  className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs tracking-tight whitespace-nowrap transition-all border ${
                    isAboutUsActive
                      ? "bg-[#232A3B] dark:bg-gradient-to-b dark:from-[#1E1E24] dark:to-[#15151A] text-white border-sky-400/40 shadow-[0_4px_14px_-4px_rgba(14,165,233,0.25)] font-semibold"
                      : "text-slate-400 hover:text-white hover:bg-white/[0.04] border-transparent font-normal"
                  }`}
                >
                  <Building2
                    size={15}
                    className={
                      isAboutUsActive ? "text-sky-400" : "text-slate-400"
                    }
                  />
                  <span>About Us</span>
                </Link>
              </nav>
            )}

            {/* RIGHT: LANGUAGE SWITCHER, THEME TOGGLE & WHATSAPP CTA */}
            <div className="flex items-center gap-1.5 sm:gap-3 shrink-0 z-20">
              {typeof setLang === "function" && (
                <div className="inline-flex items-center p-0.5 rounded-lg bg-[#151923]/90 dark:bg-[#131317] border border-white/[0.08] dark:border-white/[0.11]">
                  <Globe className="hidden xl:block w-3.5 h-3.5 text-slate-400 ml-2 mr-1" />
                  {LANGUAGES.map((item) => (
                    <button
                      key={item.code}
                      type="button"
                      onClick={() => setLang(item.code)}
                      className={`px-2 sm:px-2.5 py-1 rounded-md text-[10.5px] sm:text-[11px] font-semibold whitespace-nowrap transition-all cursor-pointer ${
                        lang === item.code
                          ? "bg-[#232A3B] dark:bg-sky-500/20 text-white dark:text-sky-300 border border-sky-400/40 shadow-2xs"
                          : "text-slate-400 hover:text-white border border-transparent"
                      }`}
                    >
                      <span className="sm:hidden">{item.short}</span>
                      <span className="hidden sm:inline">{item.label}</span>
                    </button>
                  ))}
                </div>
              )}

              {/* Theme Toggle */}
              <button
                type="button"
                onClick={() => setIsDark(!isDark)}
                className="flex items-center justify-center w-7.5 h-7.5 sm:w-8 sm:h-8 rounded-lg bg-[#151923]/80 dark:bg-[#131317] border border-white/[0.08] dark:border-white/[0.11] text-slate-300 hover:text-sky-300 hover:bg-white/[0.06] transition-all cursor-pointer shrink-0"
                aria-label="Toggle Theme"
                title={isDark ? "Switch to Light Mode" : "Switch to Dark Mode"}
              >
                {isDark ? (
                  <Sun size={14} strokeWidth={2.2} className="text-amber-400" />
                ) : (
                  <Moon size={14} strokeWidth={2.2} className="text-sky-300" />
                )}
              </button>

              {/* Direct WhatsApp Button (Desktop & Tablet) */}
              <a
                href={whatsappConnectUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-bold whitespace-nowrap transition-colors shadow-xs shrink-0"
                title="Chat on WhatsApp (+91 98980 65499)"
              >
                <PhoneCall size={14} strokeWidth={2.5} />
                <span>Connect</span>
              </a>
            </div>
          </div>
        </div>
      </header>

      {/* ========================================= */}
      {/* MOBILE BOTTOM NAVIGATION BAR              */}
      {/* ========================================= */}
      {showNavLinks && (
        <div className="pub-navbar-sora lg:hidden fixed bottom-0 left-0 w-full z-40 pb-[env(safe-area-inset-bottom)] border-t border-white/[0.08] dark:border-white/[0.1] bg-[#1B202C]/95 dark:bg-[#0B0B0E]/95 backdrop-blur-2xl transition-all">
          <div className="flex items-center justify-around h-16 px-3 max-w-md mx-auto">
            {/* Tab 1: Blogs */}
            <Link
              to="/blogs"
              className="relative flex flex-col items-center justify-center w-full h-full gap-1 outline-none select-none"
            >
              {isBlogsActive && (
                <div className="absolute top-0 left-1/2 -translate-x-1/2 w-8 h-[2.5px] rounded-b-full bg-sky-400 shadow-[0_2px_8px_rgba(56,189,248,0.65)]" />
              )}
              <div
                className={`mt-0.5 transition-colors ${
                  isBlogsActive
                    ? "text-sky-400"
                    : "text-slate-400 hover:text-white"
                }`}
              >
                <BookOpen size={19} strokeWidth={isBlogsActive ? 2.4 : 2} />
              </div>
              <span
                className={`text-[10px] tracking-tight ${
                  isBlogsActive
                    ? "text-white font-semibold"
                    : "text-slate-400 font-normal"
                }`}
              >
                Blogs
              </span>
            </Link>

            {/* Tab 2: About Us */}
            <Link
              to="/about-us"
              className="relative flex flex-col items-center justify-center w-full h-full gap-1 outline-none select-none"
            >
              {isAboutUsActive && (
                <div className="absolute top-0 left-1/2 -translate-x-1/2 w-8 h-[2.5px] rounded-b-full bg-sky-400 shadow-[0_2px_8px_rgba(56,189,248,0.65)]" />
              )}
              <div
                className={`mt-0.5 transition-colors ${
                  isAboutUsActive
                    ? "text-sky-400"
                    : "text-slate-400 hover:text-white"
                }`}
              >
                <Building2 size={19} strokeWidth={isAboutUsActive ? 2.4 : 2} />
              </div>
              <span
                className={`text-[10px] tracking-tight ${
                  isAboutUsActive
                    ? "text-white font-semibold"
                    : "text-slate-400 font-normal"
                }`}
              >
                About Us
              </span>
            </Link>

            {/* Tab 3: WhatsApp Connect */}
            <a
              href={whatsappConnectUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="relative flex flex-col items-center justify-center w-full h-full gap-1 outline-none select-none text-slate-400 hover:text-white transition-colors"
            >
              <div className="mt-0.5 text-emerald-400">
                <PhoneCall size={19} strokeWidth={2.2} />
              </div>
              <span className="text-[10px] font-semibold tracking-tight text-emerald-300">
                WhatsApp
              </span>
            </a>
          </div>
        </div>
      )}
    </>
  );
};

export default PublicNavbar;