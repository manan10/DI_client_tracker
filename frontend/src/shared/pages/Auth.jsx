// src/pages/Auth.jsx
import React, { useState, useEffect, useCallback } from "react";
import {
  Sun,
  Moon,
  ArrowLeft,
  ShieldCheck,
  KeyRound,
  FolderKanban,
  ClipboardList,
  LineChart,
  UserCheck,
  ArrowUpRight,
  Calculator,
  CalendarCheck,
  Compass,
  ArrowRight,
  X,
} from "lucide-react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import { standaloneHomePath, PUBLIC_SITE_URL } from "../config/appTarget";
import { useApi } from "../hooks/useApi";
import Logo from "../../assets/logo_nobrand.png";
import { browserSupportsWebAuthn } from "@simplewebauthn/browser";
import AuthForm from "../components/Auth/AuthForm";

const Auth = () => {
  const [users, setUsers] = useState([]);
  const [loadingUsers, setLoadingUsers] = useState(true);
  const [isBiometricSupported, setIsBiometricSupported] = useState(false);
  const [isMobileLoginOpen, setIsMobileLoginOpen] = useState(false);

  useEffect(() => {
    if (!isMobileLoginOpen) return;
    const onKeyDown = (e) => {
      if (e.key === "Escape") setIsMobileLoginOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isMobileLoginOpen]);

  // Load DM Serif Display & Inter fonts
  useEffect(() => {
    const id = "dalal-auth-dm-serif-fonts";
    if (!document.getElementById(id)) {
      const link = document.createElement("link");
      link.id = id;
      link.rel = "stylesheet";
      link.href =
        "https://fonts.googleapis.com/css2?family=DM+Serif+Display:ital@0;1&family=IBM+Plex+Mono:wght@500;600;700&family=Inter:wght@400;500;600;700&display=swap";
      document.head.appendChild(link);
    }
  }, []);

  // Theme Management aligned with AppPicker & LocalStorage
  const [isDark, setIsDark] = useState(() => {
    return (
      localStorage.theme === "dark" ||
      localStorage.getItem("app-theme") === "dark" ||
      (!("theme" in localStorage) &&
        !("app-theme" in localStorage) &&
        window.matchMedia("(prefers-color-scheme: dark)").matches)
    );
  });

  const toggleTheme = () => setIsDark((prev) => !prev);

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

  const { login, isAuthenticated, loading, user } = useAuth();
  const { request } = useApi();
  const navigate = useNavigate();

  useEffect(() => {
    setIsBiometricSupported(browserSupportsWebAuthn());

    let isMounted = true;
    const fetchUsers = async () => {
      try {
        const data = await request("/users", "GET");
        if (isMounted && data) {
          setUsers(data);
        }
      } catch (err) {
        console.error("User list error:", err);
      } finally {
        if (isMounted) setLoadingUsers(false);
      }
    };

    fetchUsers();
    return () => {
      isMounted = false;
    };
  }, [request]);

  const handleNavigation = useCallback(() => {
    navigate(standaloneHomePath || "/dashboard");
  }, [navigate]);

  useEffect(() => {
    if (!loading && isAuthenticated) {
      handleNavigation(user?.allowedApps || []);
    }
  }, [loading, isAuthenticated, user, handleNavigation]);

  const handlePasswordLogin = async (formData) => {
    try {
      const data = await request("/auth/login", "POST", {
        username: formData.username,
        password: formData.password,
      });

      if (data && data.token) {
        login(data.user, data.token);
        handleNavigation(data.user?.allowedApps || []);
      }
    } catch (err) {
      console.error("Password login failed:", err);
    }
  };

  const handleBiometricSuccess = (verificationRes) => {
    if (verificationRes && verificationRes.token) {
      login(verificationRes.user, verificationRes.token);
      handleNavigation(verificationRes.user?.allowedApps || []);
    }
  };

  const titleFont = "'DM Serif Display', Georgia, serif";

  const copilotCapabilities = [
    {
      num: "01",
      tag: "Folio Registry",
      title: "Client & Household Directory",
      desc: "Centralized records for individual, HUF, minor, and NRI investors—keeping KYC status, bank mandates, and nominee details organized.",
      icon: UserCheck,
    },
    {
      num: "02",
      tag: "Servicing Desk",
      title: "Transaction & Ticket Workflows",
      desc: "Track SIPs, step-ups, SWPs, switches, and redemptions end-to-end from client request through AMC submission and confirmation.",
      icon: ClipboardList,
    },
    {
      num: "03",
      tag: "Suitability",
      title: "Multilingual Risk Assessments",
      desc: "Issue and archive client risk profiles in English, Hindi, and Gujarati with full score history and asset-mix documentation.",
      icon: FolderKanban,
    },
    {
      num: "04",
      tag: "Operations",
      title: "Practice Insights & Audit Trail",
      desc: "Log every client interaction, monitor pending follow-ups, and maintain clean operational records under ARN-6217.",
      icon: LineChart,
    },
  ];

  return (
    <div
      className={`min-h-[100dvh] w-full flex flex-col relative selection:bg-emerald-800 selection:text-white transition-colors duration-300 ${
        isDark
          ? "bg-[#0B0C10] text-zinc-100"
          : "bg-[#FAF9F6] text-slate-900"
      }`}
    >
      {/* Subtle Editorial Atmospheric Backdrop */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 overflow-hidden z-0"
      >
        <div
          className={`absolute -top-40 -left-32 w-[560px] h-[560px] rounded-full blur-3xl opacity-40 ${
            isDark ? "bg-emerald-950/60" : "bg-emerald-100/75"
          }`}
        />
        <div
          className={`absolute top-1/3 -right-36 w-[520px] h-[520px] rounded-full blur-3xl opacity-35 ${
            isDark ? "bg-amber-950/30" : "bg-amber-100/60"
          }`}
        />
      </div>

      {/* ========================================================================= */}
      {/* 1. FLOATING TOP CONTROLS (NO NAVBAR)                                      */}
      {/* ========================================================================= */}
      <div className="absolute top-5 sm:top-6 lg:top-7 left-4 sm:left-8 lg:left-10 z-50">
        {PUBLIC_SITE_URL.startsWith("http") ? (
          <a
            href={PUBLIC_SITE_URL}
            className={`group inline-flex items-center gap-1.5 font-sans text-xs sm:text-[13px] font-medium transition-colors outline-none ${
              isDark
                ? "text-zinc-400 hover:text-white"
                : "text-slate-600 hover:text-slate-950"
            }`}
            title="Explore Dalal Investments Client & Investor Features"
            aria-label="Explore Client & Investor Features"
          >
            <ArrowLeft
              size={14}
              className={`transition-transform group-hover:-translate-x-0.5 ${
                isDark ? "text-emerald-400" : "text-emerald-700"
              }`}
            />
            <span className="group-hover:underline underline-offset-4">
              <span className="sm:hidden">Client Home</span>
              <span className="hidden sm:inline">
                Client or Prospect? Explore Investor Features
              </span>
            </span>
          </a>
        ) : (
          <Link
            to={PUBLIC_SITE_URL}
            className={`group inline-flex items-center gap-1.5 font-sans text-xs sm:text-[13px] font-medium transition-colors outline-none ${
              isDark
                ? "text-zinc-400 hover:text-white"
                : "text-slate-600 hover:text-slate-950"
            }`}
            title="Explore Dalal Investments Client & Investor Features"
            aria-label="Explore Client & Investor Features"
          >
            <ArrowLeft
              size={14}
              className={`transition-transform group-hover:-translate-x-0.5 ${
                isDark ? "text-emerald-400" : "text-emerald-700"
              }`}
            />
            <span className="group-hover:underline underline-offset-4">
              <span className="sm:hidden">Client Home</span>
              <span className="hidden sm:inline">
                Client or Prospect? Explore Investor Features
              </span>
            </span>
          </Link>
        )}
      </div>

      <div className="absolute top-4 sm:top-6 lg:top-7 right-4 sm:right-8 lg:right-10 z-50">
        <button
          type="button"
          onClick={toggleTheme}
          className={`w-9 h-9 sm:w-10 sm:h-10 flex items-center justify-center rounded-lg border shadow-xs active:scale-95 transition-all duration-200 cursor-pointer outline-none shrink-0 backdrop-blur-sm ${
            isDark
              ? "bg-white/[0.04] hover:bg-white/[0.08] text-amber-400 border-white/15"
              : "bg-white/80 hover:bg-white text-emerald-800 border-slate-300/80"
          }`}
          aria-label="Toggle Theme"
          title={isDark ? "Switch to Light Mode" : "Switch to Dark Mode"}
        >
          {isDark ? <Sun size={17} /> : <Moon size={17} />}
        </button>
      </div>

      {/* ========================================================================= */}
      {/* 2. HERO SIGN-IN WORKSPACE (HUGE DALAL INVESTMENTS BRANDING + FORM)        */}
      {/* ========================================================================= */}
      <section className="relative z-10 w-full max-w-[1280px] mx-auto px-4 sm:px-8 lg:px-12 pt-14 sm:pt-20 pb-10 lg:pb-16">
        <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-12 xl:gap-16 items-center">
          {/* --- LEFT: HUGE LOGO & DALAL INVESTMENTS BRANDING --- */}
          <div className="lg:col-span-7 flex flex-col items-center lg:items-start text-center lg:text-left min-w-0">
            {/* Huge Crest Logo (Clickable back to PublicHome) */}
            {PUBLIC_SITE_URL.startsWith("http") ? (
              <a
                href={PUBLIC_SITE_URL}
                title="Back to Dalal Investments Public Site"
                className="mb-3.5 sm:mb-6 lg:mb-7 select-none transition-transform duration-300 hover:scale-[1.03] inline-block outline-none"
              >
                <img
                  src={Logo}
                  alt="Dalal Investments Logo"
                  className="h-20 sm:h-28 lg:h-44 xl:h-48 w-auto object-contain"
                />
              </a>
            ) : (
              <Link
                to={PUBLIC_SITE_URL}
                title="Back to Dalal Investments Public Site"
                className="mb-3.5 sm:mb-6 lg:mb-7 select-none transition-transform duration-300 hover:scale-[1.03] inline-block outline-none"
              >
                <img
                  src={Logo}
                  alt="Dalal Investments Logo"
                  className="h-20 sm:h-28 lg:h-44 xl:h-48 w-auto object-contain"
                />
              </Link>
            )}

            {/* Eyebrow */}
            <div className="flex items-center gap-2.5 mb-2.5 sm:mb-3">
              <div
                className={`h-0.5 w-6 sm:w-7 rounded-full ${
                  isDark ? "bg-emerald-400" : "bg-emerald-700"
                }`}
              />
              <p
                className={`text-[10.5px] sm:text-xs font-mono font-bold uppercase tracking-[0.24em] ${
                  isDark ? "text-zinc-400" : "text-stone-500"
                }`}
              >
                Wealth • Heritage • Growth
              </p>
            </div>

            {/* Huge DALAL INVESTMENTS / INTERNAL SUITE Lockup */}
            <div className="w-fit max-w-full flex flex-col items-center lg:items-start mb-4 sm:mb-6">
              <h1
                style={{ fontFamily: titleFont }}
                className={`text-3xl sm:text-4xl lg:text-5xl xl:text-[54px] font-normal uppercase tracking-[0.08em] leading-[1.05] ${
                  isDark ? "text-white" : "text-slate-950"
                }`}
              >
                Dalal Investments
              </h1>
              <div className="w-full flex items-center justify-center lg:justify-start gap-3 sm:gap-4 mt-2.5 sm:mt-3.5">
                <span
                  className={`h-px flex-1 max-w-[44px] sm:max-w-[56px] lg:hidden ${
                    isDark
                      ? "bg-gradient-to-l from-amber-400/70 to-transparent"
                      : "bg-gradient-to-l from-amber-600/70 to-transparent"
                  }`}
                />
                <span
                  style={{ fontFamily: "'Inter', sans-serif" }}
                  className={`text-[11px] sm:text-sm font-semibold uppercase tracking-[0.34em] sm:tracking-[0.38em] pl-[0.34em] sm:pl-[0.38em] shrink-0 ${
                    isDark ? "text-emerald-400" : "text-emerald-800"
                  }`}
                >
                  Internal Suite
                </span>
                <span
                  className={`h-px flex-1 max-w-[44px] sm:max-w-[56px] lg:max-w-none lg:min-w-[48px] ${
                    isDark
                      ? "bg-gradient-to-r from-amber-400/70 to-transparent"
                      : "bg-gradient-to-r from-amber-600/70 to-transparent"
                  }`}
                />
              </div>
            </div>

            {/* Practice Description */}
            <p
              className={`font-sans text-[13.5px] sm:text-base lg:text-[17px] max-w-md sm:max-w-xl leading-relaxed mb-4 sm:mb-6 ${
                isDark ? "text-zinc-300" : "text-slate-600"
              }`}
            >
              The internal operations desk for{" "}
              <span
                className={`font-semibold whitespace-nowrap ${
                  isDark ? "text-white" : "text-slate-900"
                }`}
              >
                Dalal Investments Co-Pilot
              </span>
              . Manage mutual fund client folios, servicing workflows, risk
              assessments, and advisory records in one secure environment.
            </p>

            {/* Clean Borderless Trust Strip */}
            <div
              className={`flex flex-wrap items-center justify-center lg:justify-start gap-x-5 gap-y-2 text-xs font-sans ${
                isDark ? "text-zinc-400" : "text-slate-500"
              }`}
            >
              <span className="inline-flex items-center gap-1.5">
                <KeyRound
                  size={13}
                  className={isDark ? "text-emerald-400" : "text-emerald-700"}
                />
                <span>Passkey & Biometric Sign-In</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck
                  size={13}
                  className={isDark ? "text-emerald-400" : "text-emerald-700"}
                />
                <span>AMFI Practice • ARN-6217</span>
              </span>
            </div>
          </div>

          {/* --- RIGHT: SIGN-IN FORM (DESKTOP) / TRIGGER BUTTON (MOBILE) + CLIENT REDIRECT CARD --- */}
          <div className="lg:col-span-5 flex flex-col items-center lg:items-end gap-4">
            <div className="w-full max-w-md">
              {/* Mobile Sign-In Drawer Trigger (< lg) */}
              <div className="lg:hidden">
                <button
                  type="button"
                  onClick={() => setIsMobileLoginOpen(true)}
                  className={`w-full py-3.5 px-5 rounded-xl font-sans text-xs font-bold uppercase tracking-[0.14em] flex items-center justify-center gap-2 shadow-sm active:scale-[0.98] transition-all cursor-pointer ${
                    isDark
                      ? "bg-emerald-500 hover:bg-emerald-400 text-slate-950"
                      : "bg-emerald-800 hover:bg-emerald-900 text-white"
                  }`}
                >
                  <span>Sign In to Internal Suite</span>
                  <ArrowRight size={15} strokeWidth={2.2} />
                </button>
              </div>

              {/* Desktop Inline Sign-In Form (lg+) */}
              <div className="hidden lg:block">
                <AuthForm
                  users={users}
                  loadingUsers={loadingUsers}
                  isBiometricSupported={isBiometricSupported}
                  onSubmit={handlePasswordLogin}
                  onBiometricSuccess={handleBiometricSuccess}
                  request={request}
                  isDark={isDark}
                  titleFont={titleFont}
                />
              </div>

              {/* Helpful Redirect Callout for Clients & Prospects */}
              <div
                className={`mt-4 p-4 sm:p-5 rounded-2xl border transition-colors ${
                  isDark
                    ? "bg-white/[0.025] border-white/10"
                    : "bg-white/80 border-slate-200/90 shadow-2xs"
                }`}
              >
                <div className="flex items-start justify-between gap-3 mb-2">
                  <div>
                    <p
                      className={`font-sans text-xs font-semibold ${
                        isDark ? "text-zinc-100" : "text-slate-900"
                      }`}
                    >
                      Visiting as a client or prospective investor?
                    </p>
                    <p
                      className={`font-sans text-[11.5px] leading-relaxed mt-0.5 ${
                        isDark ? "text-zinc-400" : "text-slate-600"
                      }`}
                    >
                      This sign-in is for the internal advisory team. Explore
                      our public calculators, risk profiler, or book a checkup:
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-x-4 gap-y-2 mt-3 pt-2.5 border-t border-slate-200/70 dark:border-white/10">
                  <Link
                    to="/workspace?to=/"
                    className={`inline-flex items-center gap-1.5 text-xs font-sans font-semibold transition-colors ${
                      isDark
                        ? "text-emerald-400 hover:text-emerald-300"
                        : "text-emerald-800 hover:text-emerald-950"
                    }`}
                  >
                    <Compass size={13} />
                    <span className="hover:underline underline-offset-4">
                      Client Home
                    </span>
                  </Link>

                  <Link
                    to="/workspace?to=/investor-tools"
                    className={`inline-flex items-center gap-1.5 text-xs font-sans font-medium transition-colors ${
                      isDark
                        ? "text-zinc-300 hover:text-white"
                        : "text-slate-600 hover:text-slate-950"
                    }`}
                  >
                    <Calculator size={13} />
                    <span className="hover:underline underline-offset-4">
                      Investor Tools
                    </span>
                  </Link>

                  <Link
                    to="/workspace?to=/contact"
                    className={`inline-flex items-center gap-1.5 text-xs font-sans font-medium transition-colors ${
                      isDark
                        ? "text-zinc-300 hover:text-white"
                        : "text-slate-600 hover:text-slate-950"
                    }`}
                  >
                    <CalendarCheck size={13} />
                    <span className="hover:underline underline-offset-4">
                      Book a Checkup
                    </span>
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* 3. EXPANSIVE CO-PILOT PRACTICE ARCHITECTURE SECTION                       */}
      {/* ========================================================================= */}
      <section
        className={`relative z-10 w-full border-t ${
          isDark
            ? "border-white/10 bg-[#09090B]/50"
            : "border-slate-200/80 bg-white/55"
        }`}
      >
        <div className="max-w-[1280px] mx-auto px-4 sm:px-8 lg:px-12 py-12 sm:py-16">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8 sm:mb-10">
            <div>
              <p
                className={`font-mono text-[11px] font-bold uppercase tracking-[0.22em] mb-2 ${
                  isDark ? "text-emerald-400" : "text-emerald-800"
                }`}
              >
                DALAL INVESTMENTS CO-PILOT
              </p>
              <h2
                style={{ fontFamily: titleFont }}
                className={`text-2xl sm:text-3xl lg:text-4xl font-normal tracking-tight ${
                  isDark ? "text-white" : "text-slate-950"
                }`}
              >
                Built for Structured Client Servicing
              </h2>
            </div>

            <Link
              to="/workspace?to=/"
              className={`inline-flex items-center gap-1.5 text-xs sm:text-sm font-sans font-semibold transition-colors ${
                isDark
                  ? "text-zinc-300 hover:text-emerald-400"
                  : "text-slate-700 hover:text-emerald-800"
              }`}
            >
              <span>Visit Dalal Investments Public Desk</span>
              <ArrowUpRight size={15} />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
            {copilotCapabilities.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.num}
                  className={`flex flex-col justify-between p-5 sm:p-6 rounded-2xl border transition-colors ${
                    isDark
                      ? "bg-[#111318]/90 border-white/10"
                      : "bg-[#FAF9F6] border-slate-200/90 shadow-2xs"
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between mb-4">
                      <div
                        className={`w-10 h-10 rounded-xl flex items-center justify-center border ${
                          isDark
                            ? "bg-emerald-500/10 border-emerald-400/20 text-emerald-300"
                            : "bg-emerald-50 border-emerald-800/15 text-emerald-800"
                        }`}
                      >
                        <Icon size={18} strokeWidth={1.9} />
                      </div>
                      <span
                        className={`font-mono text-xs font-semibold ${
                          isDark ? "text-zinc-500" : "text-slate-400"
                        }`}
                      >
                        {item.num}
                      </span>
                    </div>

                    <p
                      className={`font-mono text-[10px] font-bold uppercase tracking-[0.18em] mb-1.5 ${
                        isDark ? "text-emerald-400/90" : "text-emerald-800"
                      }`}
                    >
                      {item.tag}
                    </p>
                    <h3
                      style={{ fontFamily: titleFont }}
                      className={`text-lg sm:text-xl leading-snug mb-2 ${
                        isDark ? "text-white" : "text-slate-950"
                      }`}
                    >
                      {item.title}
                    </h3>
                    <p
                      className={`font-sans text-xs sm:text-[13px] leading-relaxed ${
                        isDark ? "text-zinc-400" : "text-slate-600"
                      }`}
                    >
                      {item.desc}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* 4. EDITORIAL FOOTER                                                       */}
      {/* ========================================================================= */}
      <footer
        className={`relative z-10 w-full border-t transition-colors mt-auto ${
          isDark
            ? "border-white/10 bg-[#09090B]/80 text-zinc-500"
            : "border-slate-200/80 bg-white/80 text-slate-500"
        }`}
      >
        <div className="max-w-[1280px] mx-auto px-4 sm:px-8 lg:px-12 py-5 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs font-sans">
          <p>
            © 2026 Dalal Investments • AMFI Registered (ARN-6217)
          </p>
          <div className="flex flex-wrap items-center justify-center gap-5 font-medium">
            <Link
              to="/workspace?to=/"
              className={
                isDark ? "hover:text-zinc-200" : "hover:text-slate-900"
              }
            >
              Public Home
            </Link>
            <Link
              to="/workspace?to=/blogs"
              className={
                isDark ? "hover:text-zinc-200" : "hover:text-slate-900"
              }
            >
              Journal
            </Link>
            <Link
              to="/workspace?to=/investor-tools"
              className={
                isDark ? "hover:text-zinc-200" : "hover:text-slate-900"
              }
            >
              Investor Tools
            </Link>
            <Link
              to="/workspace?to=/about-us"
              className={
                isDark ? "hover:text-zinc-200" : "hover:text-slate-900"
              }
            >
              About & Services
            </Link>
            <Link
              to="/workspace?to=/contact"
              className={
                isDark ? "hover:text-zinc-200" : "hover:text-slate-900"
              }
            >
              Book a Checkup
            </Link>
          </div>
        </div>
      </footer>
      {/* ========================================================================= */}
      {/* 5. MOBILE SIGN-IN BOTTOM DRAWER (< lg)                                    */}
      {/* ========================================================================= */}
      {isMobileLoginOpen && (
        <div
          className="lg:hidden fixed inset-0 z-50 flex flex-col justify-end"
          role="dialog"
          aria-modal="true"
          aria-label="Sign In"
        >
          {/* Backdrop */}
          <div
            onClick={() => setIsMobileLoginOpen(false)}
            className="absolute inset-0 bg-black/55 backdrop-blur-xs"
          />

          {/* AuthForm already renders its own rounded-t-3xl mobile sheet & top handle */}
          <div className="relative z-10 w-full max-w-md mx-auto">
            <button
              type="button"
              onClick={() => setIsMobileLoginOpen(false)}
              className={`absolute top-4 right-4 z-20 p-1.5 rounded-full transition-colors cursor-pointer ${
                isDark
                  ? "text-zinc-400 hover:text-white hover:bg-white/10"
                  : "text-slate-500 hover:text-slate-900 hover:bg-slate-200/70"
              }`}
              aria-label="Close Sign In"
            >
              <X size={18} />
            </button>

            <AuthForm
              users={users}
              loadingUsers={loadingUsers}
              isBiometricSupported={isBiometricSupported}
              onSubmit={handlePasswordLogin}
              onBiometricSuccess={handleBiometricSuccess}
              request={request}
              isDark={isDark}
              titleFont={titleFont}
            />
          </div>
        </div>
      )}
    </div>
  );
};

export default Auth;