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
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { browserSupportsWebAuthn } from "@simplewebauthn/browser";
import { useAuth } from "../../../shared/hooks/useAuth";
import { useApi } from "../../../shared/hooks/useApi";
import { standaloneHomePath } from "../../../shared/config/appTarget";
import AuthForm from "../../../shared/components/Auth/AuthForm";

const BookmarkdAuth = () => {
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
    navigate(targetHome, { replace: true });
  }, [navigate, targetHome]);

  useEffect(() => {
    if (!loading && isAuthenticated) {
      handleNavigation();
    }
  }, [loading, isAuthenticated, handleNavigation]);

  const handlePasswordLogin = async (formData) => {
    try {
      const data = await request("/auth/login", "POST", {
        username: formData.username,
        password: formData.password,
      });

      if (data && data.token) {
        login(data.user, data.token);
        handleNavigation();
      }
    } catch (err) {
      console.error("Password login failed:", err);
    }
  };

  const handleBiometricSuccess = (verificationRes) => {
    if (verificationRes && verificationRes.token) {
      login(verificationRes.user, verificationRes.token);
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
            {/* Emblem Badge */}
            <div
              className={`mb-5 w-14 h-14 sm:w-16 sm:h-16 rounded-2xl flex items-center justify-center border shadow-sm ${
                isDark
                  ? "bg-[#2A1E17] border-[#5A4234] text-[#D9B675]"
                  : "bg-[#3B2B22] border-[#5A4234] text-[#F5E6CC]"
              }`}
            >
              <BookOpen size={28} strokeWidth={1.9} />
            </div>

            {/* Eyebrow */}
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

            {/* Bookmark'd Wordmark */}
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

            {/* Description */}
            <p
              className={`text-sm sm:text-base lg:text-[17px] max-w-md sm:max-w-xl leading-relaxed mb-5 ${
                isDark ? "text-[#D6C7B2]" : "text-[#5C4B3E]"
              }`}
            >
              A quiet space for your personal library, daily reading calendar,
              literary journal, and yearly reading milestones.
            </p>

            {/* Trust Strip */}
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
                <span>Passkey & Biometric Sign-In</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Lock
                  size={13}
                  className={isDark ? "text-[#D9B675]" : "text-[#7C2D36]"}
                />
                <span>Private Reading Archive</span>
              </span>
            </div>

            {/* Compact 4-Card Feature Grid */}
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

          {/* Right: Sign-In Form (Desktop) / Drawer Trigger (Mobile) */}
          <div className="lg:col-span-5 flex flex-col items-center lg:items-end">
            <div className="w-full max-w-md">
              {/* Mobile Sign-In Trigger (< lg) */}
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
                  <span>Sign In to Bookmark’d</span>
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
            Standalone Edition
          </p>
        </div>
      </footer>

      {/* Mobile Sign-In Bottom Drawer (< lg) */}
      {isMobileLoginOpen && (
        <div
          className="lg:hidden fixed inset-0 z-50 flex flex-col justify-end"
          role="dialog"
          aria-modal="true"
          aria-label="Sign In"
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

export default BookmarkdAuth;
