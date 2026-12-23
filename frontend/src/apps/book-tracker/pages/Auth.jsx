import React, { useState, useEffect, useCallback } from "react";
import {
  Sun,
  Moon,
  BookOpen,
  Calendar as CalendarIcon,
  Feather,
  BarChart3,
  KeyRound,
  Lock,
  ArrowRight,
  X,
  Eye,
  EyeOff,
  Fingerprint,
  Loader2,
  Mail,
  User,
  AtSign,
  Database,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import {
  browserSupportsWebAuthn,
  startAuthentication,
} from "@simplewebauthn/browser";
import { toast } from "sonner";
import { useAuth } from "../../../shared/hooks/useAuth";
import { useApi } from "../../../shared/hooks/useApi";
import { standaloneHomePath } from "../../../shared/config/appTarget";

const BookmarkdAuthCard = ({
  isDark,
  titleFont,
  monoFont,
  isBiometricSupported,
  request,
  onAuthSuccess,
}) => {
  const [mode, setMode] = useState("login"); // "login" | "signup"
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [passkeyLoading, setPasskeyLoading] = useState(false);
  const [migrating, setMigrating] = useState(false);
  const [migrationSummary, setMigrationSummary] = useState(null);
  const [errorMsg, setErrorMsg] = useState("");

  const [loginData, setLoginData] = useState({
    identifier: "",
    password: "",
  });

  const [signupData, setSignupData] = useState({
    name: "",
    username: "",
    email: "",
    password: "",
  });

  const switchMode = (nextMode) => {
    setMode(nextMode);
    setErrorMsg("");
    setShowPassword(false);
  };

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    if (!loginData.identifier.trim() || !loginData.password || submitting) {
      return;
    }

    setSubmitting(true);
    setErrorMsg("");
    try {
      const res = await request("/books/auth/login", "POST", {
        identifier: loginData.identifier.trim(),
        password: loginData.password,
      });
      if (res?.token) {
        onAuthSuccess(res);
      }
    } catch (err) {
      setErrorMsg(err.message || "Invalid credentials.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleSignupSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return;

    setSubmitting(true);
    setErrorMsg("");
    try {
      const res = await request("/books/auth/signup", "POST", {
        name: signupData.name.trim(),
        username: signupData.username.trim(),
        email: signupData.email.trim(),
        password: signupData.password,
      });
      if (res?.token) {
        toast.success("Welcome to Bookmark’d!");
        onAuthSuccess(res);
      }
    } catch (err) {
      setErrorMsg(err.message || "Could not create account.");
    } finally {
      setSubmitting(false);
    }
  };

  const handlePasskeyLogin = async () => {
    if (!loginData.identifier.trim()) {
      setErrorMsg("Enter your email or username first to sign in with a passkey.");
      return;
    }
    if (passkeyLoading) return;

    setPasskeyLoading(true);
    setErrorMsg("");
    try {
      const options = await request("/books/auth/webauthn/login-options", "POST", {
        identifier: loginData.identifier.trim(),
      });
      const authResp = await startAuthentication(options);
      const verification = await request(
        "/books/auth/webauthn/login-verify",
        "POST",
        {
          identifier: loginData.identifier.trim(),
          response: authResp,
        }
      );

      if (verification?.token) {
        onAuthSuccess(verification);
      }
    } catch (err) {
      if (err.name === "NotAllowedError") {
        setErrorMsg("Passkey prompt was cancelled or timed out.");
      } else {
        setErrorMsg(err.message || "Passkey sign-in failed.");
      }
    } finally {
      setPasskeyLoading(false);
    }
  };

  const handleMigrateUsers = async () => {
    if (migrating) return;
    setMigrating(true);
    setErrorMsg("");
    setMigrationSummary(null);
    try {
      const res = await request("/books/auth/migrate-legacy-users", "POST");
      if (res?.summary) {
        setMigrationSummary(res.summary);
        toast.success(
          `Migrated ${res.summary.usersCreated} user(s), ${res.summary.entriesMoved} book(s), ${res.summary.logsMoved} log(s).`
        );
      }
    } catch (err) {
      setErrorMsg(err.message || "Failed to migrate legacy users.");
    } finally {
      setMigrating(false);
    }
  };

  const inputClass = `w-full h-11 pl-10 pr-3.5 rounded-xl border text-sm transition-all outline-none ${
    isDark
      ? "bg-[#16100C] border-[#4A382D] text-[#FAF4E8] placeholder:text-[#7D6B59] focus:border-[#D9B675] focus:ring-2 focus:ring-[#D9B675]/20"
      : "bg-white border-[#D6C9B4] text-[#2A1F18] placeholder:text-[#9B8B78] focus:border-[#7C2D36] focus:ring-2 focus:ring-[#7C2D36]/15"
  }`;

  const labelClass = `block text-xs font-semibold mb-1.5 ${
    isDark ? "text-[#D6C7B2]" : "text-[#4A3B31]"
  }`;

  const iconClass = `w-4 h-4 ${
    isDark ? "text-[#8E7C68]" : "text-[#9B8B78]"
  }`;

  return (
    <div
      className={`relative w-full transition-all duration-300 rounded-t-3xl rounded-b-none border-t border-x border-b-0 px-6 pt-5 pb-7 lg:rounded-2xl lg:border lg:p-8 ${
        isDark
          ? "border-[#4A382D] bg-[#231914] text-[#FAF4E8] shadow-[0_-12px_36px_rgba(0,0,0,0.45)] lg:shadow-[0_20px_50px_rgba(0,0,0,0.5)]"
          : "border-[#D6C9B4] bg-[#FFFDF8] text-[#2A1F18] shadow-[0_-12px_36px_rgba(42,31,24,0.1)] lg:shadow-[0_20px_50px_-12px_rgba(42,31,24,0.12)]"
      }`}
    >
      {/* Top Accent Rail */}
      <div
        className={`hidden lg:block absolute top-0 inset-x-8 h-[2px] bg-gradient-to-r from-transparent to-transparent ${
          isDark ? "via-[#D9B675]/75" : "via-[#7C2D36]/75"
        }`}
      />

      {/* Mobile Drawer Handle */}
      <div
        className={`lg:hidden w-10 h-1 rounded-full mx-auto mb-4 ${
          isDark ? "bg-[#4A382D]" : "bg-[#D6C9B4]"
        }`}
      />

      {/* Mode Switcher */}
      <div
        className={`grid grid-cols-2 p-1 rounded-xl mb-5 border ${
          isDark
            ? "bg-[#16100C] border-[#3D2E25]"
            : "bg-[#F3ECE0] border-[#E2D7C5]"
        }`}
      >
        <button
          type="button"
          onClick={() => switchMode("login")}
          className={`py-2 rounded-lg text-xs font-bold uppercase tracking-[0.12em] transition-all cursor-pointer ${
            mode === "login"
              ? isDark
                ? "bg-[#7C2D36] text-[#FAF4E8] shadow-xs"
                : "bg-[#3B2B22] text-[#FAF4E8] shadow-xs"
              : isDark
              ? "text-[#A89882] hover:text-[#FAF4E8]"
              : "text-[#6B5A4C] hover:text-[#2A1F18]"
          }`}
        >
          Sign In
        </button>
        <button
          type="button"
          onClick={() => switchMode("signup")}
          className={`py-2 rounded-lg text-xs font-bold uppercase tracking-[0.12em] transition-all cursor-pointer ${
            mode === "signup"
              ? isDark
                ? "bg-[#7C2D36] text-[#FAF4E8] shadow-xs"
                : "bg-[#3B2B22] text-[#FAF4E8] shadow-xs"
              : isDark
              ? "text-[#A89882] hover:text-[#FAF4E8]"
              : "text-[#6B5A4C] hover:text-[#2A1F18]"
          }`}
        >
          Create Account
        </button>
      </div>

      {/* Header */}
      <div className="mb-5">
        <p
          style={{ fontFamily: monoFont }}
          className={`text-[10px] font-bold uppercase tracking-[0.2em] mb-1 ${
            isDark ? "text-[#D9B675]" : "text-[#7C2D36]"
          }`}
        >
          {mode === "login" ? "Welcome Back" : "Start Your Shelf"}
        </p>
        <h2
          style={{ fontFamily: titleFont }}
          className="text-2xl sm:text-3xl font-bold leading-tight"
        >
          {mode === "login" ? "Open Your Library" : "Create Bookmark’d Account"}
        </h2>
      </div>

      {errorMsg && (
        <div
          role="alert"
          className={`mb-4 px-3.5 py-2.5 rounded-xl border text-xs font-medium ${
            isDark
              ? "bg-rose-950/50 border-rose-500/40 text-rose-200"
              : "bg-rose-50 border-rose-200 text-rose-800"
          }`}
        >
          {errorMsg}
        </div>
      )}

      {mode === "login" ? (
        <form onSubmit={handleLoginSubmit} className="space-y-4">
          <div>
            <label className={labelClass}>Email or Username</label>
            <div className="relative">
              <Mail
                className={`absolute left-3.5 top-1/2 -translate-y-1/2 ${iconClass}`}
              />
              <input
                type="text"
                autoComplete="username"
                required
                placeholder="you@example.com or username"
                value={loginData.identifier}
                onChange={(e) =>
                  setLoginData((prev) => ({
                    ...prev,
                    identifier: e.target.value,
                  }))
                }
                className={inputClass}
              />
            </div>
          </div>

          <div>
            <label className={labelClass}>Password</label>
            <div className="relative">
              <Lock
                className={`absolute left-3.5 top-1/2 -translate-y-1/2 ${iconClass}`}
              />
              <input
                type={showPassword ? "text" : "password"}
                autoComplete="current-password"
                required
                placeholder="Enter your password"
                value={loginData.password}
                onChange={(e) =>
                  setLoginData((prev) => ({
                    ...prev,
                    password: e.target.value,
                  }))
                }
                className={`${inputClass} pr-10`}
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                className={`absolute right-3 top-1/2 -translate-y-1/2 p-1 rounded cursor-pointer ${
                  isDark
                    ? "text-[#8E7C68] hover:text-[#FAF4E8]"
                    : "text-[#8C7A68] hover:text-[#2A1F18]"
                }`}
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className={`w-full h-11 rounded-xl text-xs font-bold uppercase tracking-[0.15em] flex items-center justify-center gap-2 transition-all cursor-pointer disabled:opacity-60 ${
              isDark
                ? "bg-[#D97782] hover:bg-[#E28A94] text-[#16100C]"
                : "bg-[#7C2D36] hover:bg-[#65232B] text-[#FAF6EC]"
            }`}
          >
            {submitting ? (
              <>
                <Loader2 size={16} className="animate-spin" />
                <span>Signing In...</span>
              </>
            ) : (
              <>
                <span>Sign In</span>
                <ArrowRight size={15} />
              </>
            )}
          </button>

          {isBiometricSupported && (
            <>
              <div className="relative flex items-center py-1">
                <div
                  className={`flex-grow border-t ${
                    isDark ? "border-[#3D2E25]" : "border-[#E5DEC9]"
                  }`}
                />
                <span
                  style={{ fontFamily: monoFont }}
                  className={`mx-3 text-[10px] uppercase tracking-widest ${
                    isDark ? "text-[#8E7C68]" : "text-[#9B8B78]"
                  }`}
                >
                  or
                </span>
                <div
                  className={`flex-grow border-t ${
                    isDark ? "border-[#3D2E25]" : "border-[#E5DEC9]"
                  }`}
                />
              </div>

              <button
                type="button"
                onClick={handlePasskeyLogin}
                disabled={passkeyLoading}
                className={`w-full h-11 rounded-xl border text-xs font-semibold flex items-center justify-center gap-2 transition-all cursor-pointer disabled:opacity-60 ${
                  isDark
                    ? "bg-[#16100C] border-[#5A4234] text-[#D9B675] hover:border-[#D9B675]"
                    : "bg-[#FAF6EC] border-[#CBBFA8] text-[#3B2B22] hover:border-[#7C2D36]"
                }`}
              >
                {passkeyLoading ? (
                  <>
                    <Loader2 size={16} className="animate-spin" />
                    <span>Verifying Passkey...</span>
                  </>
                ) : (
                  <>
                    <Fingerprint size={16} />
                    <span>Sign In with Passkey</span>
                  </>
                )}
              </button>
            </>
          )}
        </form>
      ) : (
        <form onSubmit={handleSignupSubmit} className="space-y-3.5">
          <div>
            <label className={labelClass}>Full Name</label>
            <div className="relative">
              <User
                className={`absolute left-3.5 top-1/2 -translate-y-1/2 ${iconClass}`}
              />
              <input
                type="text"
                autoComplete="name"
                required
                placeholder="Your name"
                value={signupData.name}
                onChange={(e) =>
                  setSignupData((prev) => ({ ...prev, name: e.target.value }))
                }
                className={inputClass}
              />
            </div>
          </div>

          <div>
            <label className={labelClass}>Username</label>
            <div className="relative">
              <AtSign
                className={`absolute left-3.5 top-1/2 -translate-y-1/2 ${iconClass}`}
              />
              <input
                type="text"
                autoComplete="username"
                required
                minLength={3}
                placeholder="reader_handle"
                value={signupData.username}
                onChange={(e) =>
                  setSignupData((prev) => ({
                    ...prev,
                    username: e.target.value,
                  }))
                }
                className={inputClass}
              />
            </div>
          </div>

          <div>
            <label className={labelClass}>Email</label>
            <div className="relative">
              <Mail
                className={`absolute left-3.5 top-1/2 -translate-y-1/2 ${iconClass}`}
              />
              <input
                type="email"
                autoComplete="email"
                required
                placeholder="you@example.com"
                value={signupData.email}
                onChange={(e) =>
                  setSignupData((prev) => ({ ...prev, email: e.target.value }))
                }
                className={inputClass}
              />
            </div>
          </div>

          <div>
            <label className={labelClass}>Password</label>
            <div className="relative">
              <Lock
                className={`absolute left-3.5 top-1/2 -translate-y-1/2 ${iconClass}`}
              />
              <input
                type={showPassword ? "text" : "password"}
                autoComplete="new-password"
                required
                minLength={6}
                placeholder="At least 6 characters"
                value={signupData.password}
                onChange={(e) =>
                  setSignupData((prev) => ({
                    ...prev,
                    password: e.target.value,
                  }))
                }
                className={`${inputClass} pr-10`}
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                className={`absolute right-3 top-1/2 -translate-y-1/2 p-1 rounded cursor-pointer ${
                  isDark
                    ? "text-[#8E7C68] hover:text-[#FAF4E8]"
                    : "text-[#8C7A68] hover:text-[#2A1F18]"
                }`}
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className={`w-full h-11 rounded-xl text-xs font-bold uppercase tracking-[0.15em] flex items-center justify-center gap-2 transition-all cursor-pointer disabled:opacity-60 ${
              isDark
                ? "bg-[#D97782] hover:bg-[#E28A94] text-[#16100C]"
                : "bg-[#7C2D36] hover:bg-[#65232B] text-[#FAF6EC]"
            }`}
          >
            {submitting ? (
              <>
                <Loader2 size={16} className="animate-spin" />
                <span>Creating Account...</span>
              </>
            ) : (
              <>
                <span>Create Account</span>
                <ArrowRight size={15} />
              </>
            )}
          </button>
        </form>
      )}

      {/* One-time Legacy User & Data Migration Trigger */}
      <div
        className={`mt-5 pt-4 border-t ${
          isDark ? "border-[#3D2E25]" : "border-[#E5DEC9]"
        }`}
      >
        <button
          type="button"
          onClick={handleMigrateUsers}
          disabled={migrating}
          className={`w-full py-2 px-3 rounded-lg border text-[11px] font-semibold flex items-center justify-center gap-1.5 transition-all cursor-pointer disabled:opacity-60 ${
            isDark
              ? "bg-[#16100C]/80 border-[#4A382D] text-[#CBBFA8] hover:border-[#D9B675] hover:text-[#FAF4E8]"
              : "bg-[#FAF6EC] border-[#D6C9B4] text-[#6B5A4C] hover:border-[#7C2D36] hover:text-[#2A1F18]"
          }`}
        >
          {migrating ? (
            <>
              <Loader2 size={13} className="animate-spin" />
              <span>Migrating Users & Reading Data...</span>
            </>
          ) : (
            <>
              <Database size={13} />
              <span>Import Existing Users & Reading Data (One-Time)</span>
            </>
          )}
        </button>

        {migrationSummary && (
          <p
            style={{ fontFamily: monoFont }}
            className={`mt-2 text-[10.5px] text-center leading-relaxed ${
              isDark ? "text-[#D9B675]" : "text-[#7C2D36]"
            }`}
          >
            Created: {migrationSummary.usersCreated} | Reused:{" "}
            {migrationSummary.usersReused} | Books:{" "}
            {migrationSummary.entriesMoved} | Logs: {migrationSummary.logsMoved}
          </p>
        )}
      </div>
    </div>
  );
};

const BookmarkdAuth = () => {
  const [isBiometricSupported, setIsBiometricSupported] = useState(false);
  const [isMobileLoginOpen, setIsMobileLoginOpen] = useState(false);

  useEffect(() => {
    setIsBiometricSupported(browserSupportsWebAuthn());
  }, []);

  useEffect(() => {
    if (!isMobileLoginOpen) return;
    const onKeyDown = (e) => {
      if (e.key === "Escape") setIsMobileLoginOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isMobileLoginOpen]);

  // Load Bookmark'd editorial fonts
  useEffect(() => {
    const id = "bookmarkd-locked-fonts";
    if (!document.getElementById(id)) {
      const link = document.createElement("link");
      link.id = id;
      link.rel = "stylesheet";
      link.href =
        "https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,500;0,600;0,700;1,500;1,600;1,700&family=Fira+Code:wght@500;600;700&family=Spectral:ital,wght@0,600;0,700;1,600;1,700&family=Work+Sans:wght@400;500;600;700&display=swap";
      document.head.appendChild(link);
    }
  }, []);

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

  const { login, isAuthenticated, loading } = useAuth();
  const { request } = useApi();
  const navigate = useNavigate();

  const targetHome = standaloneHomePath || "/book-tracker/calendar";

  const handleNavigation = useCallback(() => {
    navigate(targetHome, { replace: true });
  }, [navigate, targetHome]);

  useEffect(() => {
    if (!loading && isAuthenticated) {
      handleNavigation();
    }
  }, [loading, isAuthenticated, handleNavigation]);

  const handleAuthSuccess = (authRes) => {
    if (authRes?.token && authRes?.user) {
      login(authRes.user, authRes.token);
      handleNavigation();
    }
  };

  const titleFont = "'Cormorant Garamond', Georgia, serif";
  const bodyFont = "'Work Sans', sans-serif";
  const monoFont = "'Fira Code', monospace";

  const features = [
    {
      num: "01",
      tag: "Daily Streak",
      title: "Habit Calendar",
      desc: "Log daily reading sessions, track pages and minutes, and keep your reading streak alive.",
      icon: CalendarIcon,
    },
    {
      num: "02",
      tag: "Collection",
      title: "Personal Library",
      desc: "Curate your shelf across currently reading, completed, and up-next titles with ratings.",
      icon: BookOpen,
    },
    {
      num: "03",
      tag: "Reflections",
      title: "Reading Journal",
      desc: "Save memorable quotes, chapter thoughts, and personal takeaways for every book.",
      icon: Feather,
    },
    {
      num: "04",
      tag: "Analytics",
      title: "Reading Stats",
      desc: "Explore reading pace, monthly volume, and yearly milestones at a glance.",
      icon: BarChart3,
    },
  ];

  return (
    <div
      style={{ fontFamily: bodyFont }}
      className={`min-h-[100dvh] w-full flex flex-col relative transition-colors duration-300 selection:bg-[#7C2D36] selection:text-[#FAF6EC] ${
        isDark
          ? "bg-[#16100C] text-[#F5E6CC]"
          : "bg-[#FAF6EC] text-[#2C241E]"
      }`}
    >
      {/* Warm Literary Atmospheric Backdrop */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 overflow-hidden z-0"
      >
        <div
          className={`absolute -top-40 -left-32 w-[540px] h-[540px] rounded-full blur-3xl opacity-45 ${
            isDark ? "bg-[#3B2B22]/70" : "bg-[#E6CFA8]/65"
          }`}
        />
        <div
          className={`absolute top-1/3 -right-36 w-[500px] h-[500px] rounded-full blur-3xl opacity-35 ${
            isDark ? "bg-[#7C2D36]/25" : "bg-[#D9B675]/35"
          }`}
        />
      </div>

      {/* Top-Right Theme Toggle */}
      <div className="absolute top-4 sm:top-6 lg:top-7 right-4 sm:right-8 lg:right-10 z-50">
        <button
          type="button"
          onClick={toggleTheme}
          className={`w-9 h-9 sm:w-10 sm:h-10 flex items-center justify-center rounded-lg border shadow-xs active:scale-95 transition-all duration-200 cursor-pointer outline-none shrink-0 backdrop-blur-sm ${
            isDark
              ? "bg-[#231914]/85 hover:bg-[#3B2B22] text-[#D9B675] border-[#5A4234]"
              : "bg-[#F5E6CC]/90 hover:bg-[#EFE0C4] text-[#7C2D36] border-[#CBBFA8]"
          }`}
          aria-label="Toggle Theme"
          title={isDark ? "Switch to Light Mode" : "Switch to Dark Mode"}
        >
          {isDark ? <Sun size={17} /> : <Moon size={17} />}
        </button>
      </div>

      {/* Hero Sign-In Workspace */}
      <section className="relative z-10 w-full max-w-[1240px] mx-auto px-4 sm:px-8 lg:px-12 pt-14 sm:pt-20 pb-10 lg:pb-16 flex-1 flex items-center">
        <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 xl:gap-16 items-center">
          {/* Left: Bookmark'd Brand & Feature Highlights */}
          <div className="lg:col-span-7 flex flex-col items-center lg:items-start text-center lg:text-left min-w-0">
            <div
              className={`mb-5 w-14 h-14 sm:w-16 sm:h-16 rounded-2xl flex items-center justify-center border shadow-sm ${
                isDark
                  ? "bg-[#2A1E17] border-[#5A4234] text-[#D9B675]"
                  : "bg-[#3B2B22] border-[#5A4234] text-[#F5E6CC]"
              }`}
            >
              <BookOpen size={28} strokeWidth={1.9} />
            </div>

            <div className="flex items-center gap-2.5 mb-3">
              <div
                className={`h-0.5 w-6 sm:w-7 rounded-full ${
                  isDark ? "bg-[#D97782]" : "bg-[#7C2D36]"
                }`}
              />
              <p
                style={{ fontFamily: monoFont }}
                className={`text-[10.5px] sm:text-xs font-bold uppercase tracking-[0.22em] ${
                  isDark ? "text-[#CBBFA8]" : "text-[#8C6D46]"
                }`}
              >
                Personal Library • Reading Habit
              </p>
            </div>

            <div className="w-fit max-w-full flex flex-col items-center lg:items-start mb-4 sm:mb-5">
              <h1
                style={{ fontFamily: titleFont }}
                className={`inline-flex items-baseline text-5xl sm:text-6xl lg:text-7xl font-bold leading-none tracking-[-0.02em] ${
                  isDark ? "text-[#FAF4E8]" : "text-[#2A1F18]"
                }`}
              >
                <span>Bookmark</span>
                <span className="inline-flex items-baseline mx-[1px]">
                  <svg
                    viewBox="0 0 16 24"
                    className="w-[15px] sm:w-[19px] lg:w-[22px] h-[22px] sm:h-[28px] lg:h-[32px] self-start mt-[4px] sm:mt-[6px] -rotate-6 origin-top overflow-visible shrink-0"
                    fill="none"
                    aria-hidden="true"
                  >
                    <path
                      d="M2.5 2H10.5L13.5 5V21.5L8 17.2L2.5 21.5V2Z"
                      className={isDark ? "fill-[#D97782]" : "fill-[#7C2D36]"}
                    />
                    <path
                      d="M4.5 4.2H9.6L11.5 6.1V17.4L8 14.8L4.5 17.4V4.2Z"
                      className="stroke-[#F5E6CC]/75"
                      strokeWidth="1"
                    />
                  </svg>
                  <span
                    className={`italic font-semibold ml-[1px] ${
                      isDark ? "text-[#D9B675]" : "text-[#7C2D36]"
                    }`}
                  >
                    d
                  </span>
                </span>
              </h1>

              <div className="w-full flex items-center justify-center lg:justify-start gap-3 mt-3">
                <span
                  className={`h-px flex-1 max-w-[44px] lg:hidden ${
                    isDark
                      ? "bg-gradient-to-l from-[#D9B675]/60 to-transparent"
                      : "bg-gradient-to-l from-[#8C6D46]/60 to-transparent"
                  }`}
                />
                <span
                  style={{ fontFamily: monoFont }}
                  className={`text-[11px] sm:text-xs font-semibold uppercase tracking-[0.3em] shrink-0 ${
                    isDark ? "text-[#D9B675]" : "text-[#7C2D36]"
                  }`}
                >
                  Reading Vault
                </span>
                <span
                  className={`h-px flex-1 max-w-[44px] lg:max-w-none lg:min-w-[64px] ${
                    isDark
                      ? "bg-gradient-to-r from-[#D9B675]/60 to-transparent"
                      : "bg-gradient-to-r from-[#8C6D46]/60 to-transparent"
                  }`}
                />
              </div>
            </div>

            <p
              className={`text-sm sm:text-base lg:text-[17px] max-w-md sm:max-w-xl leading-relaxed mb-5 ${
                isDark ? "text-[#D6C7B2]" : "text-[#5C4B3E]"
              }`}
            >
              A quiet space for your personal library, daily reading calendar,
              literary journal, and yearly reading milestones.
            </p>

            <div
              className={`flex flex-wrap items-center justify-center lg:justify-start gap-x-5 gap-y-2 text-xs mb-7 ${
                isDark ? "text-[#A89882]" : "text-[#786656]"
              }`}
            >
              <span className="inline-flex items-center gap-1.5">
                <KeyRound
                  size={13}
                  className={isDark ? "text-[#D9B675]" : "text-[#7C2D36]"}
                />
                <span>Passkey & Password Sign-In</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Lock
                  size={13}
                  className={isDark ? "text-[#D9B675]" : "text-[#7C2D36]"}
                />
                <span>Private Reading Archive</span>
              </span>
            </div>

            <div className="w-full grid grid-cols-1 sm:grid-cols-2 gap-3.5 text-left">
              {features.map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.num}
                    className={`p-4 rounded-xl border transition-colors ${
                      isDark
                        ? "bg-[#231914]/80 border-[#3D2E25]"
                        : "bg-white/75 border-[#DFD5C2] shadow-2xs"
                    }`}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <Icon
                          size={15}
                          className={
                            isDark ? "text-[#D9B675]" : "text-[#7C2D36]"
                          }
                        />
                        <span
                          style={{ fontFamily: monoFont }}
                          className={`text-[10px] font-bold uppercase tracking-[0.16em] ${
                            isDark ? "text-[#D97782]" : "text-[#7C2D36]"
                          }`}
                        >
                          {item.tag}
                        </span>
                      </div>
                      <span
                        style={{ fontFamily: monoFont }}
                        className={`text-[11px] font-semibold ${
                          isDark ? "text-[#7D6B59]" : "text-[#A39382]"
                        }`}
                      >
                        {item.num}
                      </span>
                    </div>
                    <h2
                      style={{ fontFamily: titleFont }}
                      className={`text-lg font-bold leading-snug mb-1 ${
                        isDark ? "text-[#FAF4E8]" : "text-[#2A1F18]"
                      }`}
                    >
                      {item.title}
                    </h2>
                    <p
                      className={`text-xs leading-relaxed ${
                        isDark ? "text-[#B8A894]" : "text-[#6B5A4C]"
                      }`}
                    >
                      {item.desc}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right: Sign-In / Sign-Up Card (Desktop) + Drawer Trigger (Mobile) */}
          <div className="lg:col-span-5 flex flex-col items-center lg:items-end">
            <div className="w-full max-w-md">
              <div className="lg:hidden">
                <button
                  type="button"
                  onClick={() => setIsMobileLoginOpen(true)}
                  className={`w-full py-3.5 px-5 rounded-xl text-xs font-bold uppercase tracking-[0.14em] flex items-center justify-center gap-2 shadow-sm active:scale-[0.98] transition-all cursor-pointer ${
                    isDark
                      ? "bg-[#D97782] hover:bg-[#E28A94] text-[#16100C]"
                      : "bg-[#7C2D36] hover:bg-[#65232B] text-[#FAF6EC]"
                  }`}
                >
                  <span>Sign In or Create Account</span>
                  <ArrowRight size={15} strokeWidth={2.2} />
                </button>
              </div>

              <div className="hidden lg:block">
                <BookmarkdAuthCard
                  isDark={isDark}
                  titleFont={titleFont}
                  monoFont={monoFont}
                  isBiometricSupported={isBiometricSupported}
                  request={request}
                  onAuthSuccess={handleAuthSuccess}
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer
        className={`relative z-10 w-full border-t transition-colors mt-auto ${
          isDark
            ? "border-[#3D2E25] bg-[#140E0B]/80 text-[#9B8B78]"
            : "border-[#DFD5C2] bg-[#F5EFE2]/80 text-[#786656]"
        }`}
      >
        <div className="max-w-[1240px] mx-auto px-4 sm:px-8 lg:px-12 py-4 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs">
          <p>© 2026 Bookmark’d • Personal Library & Reading Habit</p>
          <p style={{ fontFamily: monoFont }} className="text-[11px] opacity-80">
            Independent Reading Space
          </p>
        </div>
      </footer>

      {/* Mobile Bottom Drawer (< lg) */}
      {isMobileLoginOpen && (
        <div
          className="lg:hidden fixed inset-0 z-50 flex flex-col justify-end"
          role="dialog"
          aria-modal="true"
          aria-label="Sign In or Create Account"
        >
          <div
            onClick={() => setIsMobileLoginOpen(false)}
            className="absolute inset-0 bg-black/55 backdrop-blur-xs"
          />

          <div className="relative z-10 w-full max-w-md mx-auto">
            <button
              type="button"
              onClick={() => setIsMobileLoginOpen(false)}
              className={`absolute top-4 right-4 z-20 p-1.5 rounded-full transition-colors cursor-pointer ${
                isDark
                  ? "text-[#CBBFA8] hover:text-white hover:bg-white/10"
                  : "text-[#6B5A4C] hover:text-[#2A1F18] hover:bg-[#E5DEC9]/70"
              }`}
              aria-label="Close Sign In"
            >
              <X size={18} />
            </button>

            <BookmarkdAuthCard
              isDark={isDark}
              titleFont={titleFont}
              monoFont={monoFont}
              isBiometricSupported={isBiometricSupported}
              request={request}
              onAuthSuccess={handleAuthSuccess}
            />
          </div>
        </div>
      )}
    </div>
  );
};

export default BookmarkdAuth;
