// src/pages/Auth.jsx
import React, { useState, useEffect, useCallback } from "react";
import { Sun, Moon } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import { useApi } from "../hooks/useApi";
import Logo from "../../assets/logo_nobrand.png";
import { browserSupportsWebAuthn } from "@simplewebauthn/browser";
import AuthForm from "../components/Auth/AuthForm";

const Auth = () => {
  const [users, setUsers] = useState([]);
  const [loadingUsers, setLoadingUsers] = useState(true);
  const [isBiometricSupported, setIsBiometricSupported] = useState(false);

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

  const { login } = useAuth();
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

  const handleNavigation = useCallback(
    (apps = []) => {
      if (apps.length === 1 && apps.includes("EXPENSE_TRACKER")) {
        navigate("/expenses");
      } else if (apps.length === 1 && apps.includes("CLIENT_TRACKER")) {
        navigate("/dashboard");
      } else {
        navigate("/");
      }
    },
    [navigate]
  );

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

  return (
    <div
      className={`h-[100dvh] w-screen flex flex-col overflow-hidden relative selection:bg-emerald-800 selection:text-white transition-colors duration-300 ${
        isDark
          ? "bg-[#191C22] text-slate-100"
          : "bg-[#F5F2EB] text-slate-900"
      }`}
    >
      {/* ========================================================================= */}
      {/* 1. THEME SWITCHER                                                         */}
      {/* ========================================================================= */}
      <div className="absolute top-4 sm:top-6 lg:top-7 right-4 sm:right-8 lg:right-10 z-50">
        <button
          type="button"
          onClick={toggleTheme}
          className={`w-9 h-9 sm:w-10 sm:h-10 flex items-center justify-center rounded-lg border shadow-xs active:scale-95 transition-all duration-200 cursor-pointer outline-none shrink-0 ${
            isDark
              ? "bg-[#20242C] hover:bg-[#272C36] text-emerald-300 border-emerald-500/30"
              : "bg-[#FAF9F6] hover:bg-white text-emerald-800 border-emerald-700/25"
          }`}
          aria-label="Toggle Theme"
        >
          {isDark ? (
            <Sun size={17} className="text-amber-400" />
          ) : (
            <Moon size={17} className="text-emerald-700" />
          )}
        </button>
      </div>

      {/* ========================================================================= */}
      {/* 2. MAIN WORKSPACE (RESPONSIVE ZERO-SCROLL)                                */}
      {/* ========================================================================= */}
      <main className="relative z-10 flex-1 w-full max-w-6xl mx-auto flex flex-col lg:flex-row items-center justify-between lg:justify-center px-4 sm:px-8 lg:px-12 pt-4 pb-0 lg:py-6 gap-3 lg:gap-16 xl:gap-24 min-h-0">
        {/* --- LEFT: UNIFIED-AXIS BRANDING --- */}
        <div className="w-full lg:w-[50%] flex flex-col items-center lg:items-start text-center lg:text-left shrink-0 mt-1 sm:mt-3 lg:mt-0 min-w-0">
          {/* Logo */}
          <div className="mb-3 sm:mb-4 lg:mb-6 select-none transition-transform duration-300 hover:scale-105">
            <img
              src={Logo}
              alt="Dalal Studio Logo"
              className="h-16 sm:h-24 lg:h-40 xl:h-44 w-auto object-contain"
            />
          </div>

          {/* Eyebrow */}
          <div className="flex items-center gap-2.5 mb-2 sm:mb-3">
            <div
              className={`h-0.5 w-6 sm:w-7 rounded-full ${
                isDark ? "bg-emerald-400" : "bg-emerald-700"
              }`}
            />
            <p
              className={`text-[10px] sm:text-xs font-sans font-bold uppercase tracking-[0.25em] ${
                isDark ? "text-slate-400" : "text-stone-500"
              }`}
            >
              Wealth • Heritage • Growth
            </p>
          </div>

          {/* DM Serif Display Title Lockup */}
          <div className="w-fit max-w-full flex flex-col items-center lg:items-start mb-3.5 sm:mb-4">
            <h1
              style={{ fontFamily: titleFont }}
              className={`text-4xl sm:text-5xl lg:text-6xl xl:text-[68px] font-normal uppercase tracking-[0.14em] leading-none ${
                isDark ? "text-slate-100" : "text-slate-900"
              }`}
            >
              Dalal
            </h1>
            <div className="w-full flex items-center gap-3 sm:gap-3.5 mt-2.5 sm:mt-3">
              <span
                className={`h-px w-8 sm:w-10 lg:hidden ${
                  isDark ? "bg-amber-400/70" : "bg-amber-600/70"
                }`}
              />
              <span
                style={{ fontFamily: "'Inter', sans-serif" }}
                className={`text-xs sm:text-sm font-semibold uppercase tracking-[0.36em] pl-[0.36em] shrink-0 ${
                  isDark ? "text-emerald-400" : "text-emerald-800"
                }`}
              >
                Studio
              </span>
              <span
                className={`h-px flex-1 min-w-[32px] ${
                  isDark
                    ? "bg-gradient-to-r from-amber-400/70 to-transparent"
                    : "bg-gradient-to-r from-amber-600/70 to-transparent"
                }`}
              />
            </div>
          </div>

          {/* Family Business Description */}
          <p
            style={{ fontFamily: "'Inter', sans-serif" }}
            className={`text-xs sm:text-base lg:text-[16px] max-w-md lg:max-w-lg leading-relaxed mb-4 ${
              isDark ? "text-slate-300" : "text-stone-600"
            }`}
          >
            Welcome to the centralized family portal. Track client folios,
            monitor mutual fund distributions, and manage daily accounts in one
            secure space.
          </p>

          {/* Desktop Mini App Indicators */}
          <div className="hidden lg:flex items-center gap-3 w-full max-w-md pt-1">
            <div
              className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg border text-xs font-sans font-medium shadow-2xs ${
                isDark
                  ? "border-white/10 bg-[#20242C] text-slate-300"
                  : "border-stone-300/90 bg-[#FAF9F6] text-stone-700"
              }`}
            >
              <span
                className={`w-1.5 h-1.5 rounded-full ${
                  isDark ? "bg-sky-400" : "bg-sky-600"
                }`}
              />
              <span>Mutual Fund CRM</span>
            </div>
            <div
              className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg border text-xs font-sans font-medium shadow-2xs ${
                isDark
                  ? "border-white/10 bg-[#20242C] text-slate-300"
                  : "border-stone-300/90 bg-[#FAF9F6] text-stone-700"
              }`}
            >
              <span
                className={`w-1.5 h-1.5 rounded-full ${
                  isDark ? "bg-emerald-400" : "bg-emerald-700"
                }`}
              />
              <span>Daily Accounts</span>
            </div>
          </div>
        </div>

        {/* --- RIGHT: FORM CONTAINER --- */}
        <div className="w-full max-w-sm sm:max-w-md lg:max-w-[440px] shrink-0 mt-auto lg:mt-0">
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
      </main>

      {/* ========================================================================= */}
      {/* 3. CLEAN MINIMAL FOOTER (DESKTOP)                                         */}
      {/* ========================================================================= */}
      <footer
        className={`hidden lg:flex relative z-10 w-full max-w-6xl mx-auto px-4 sm:px-8 lg:px-12 py-3 items-center justify-center text-xs font-sans shrink-0 ${
          isDark ? "text-slate-500" : "text-stone-400"
        }`}
      >
        <p>© 2026 Dalal Investment. All rights reserved.</p>
      </footer>
    </div>
  );
};

export default Auth;