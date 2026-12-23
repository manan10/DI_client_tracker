import React, { useState, useEffect, useCallback } from "react";
import {
  BookOpen,
  Calendar as CalendarIcon,
  Feather,
  BarChart3,
  Lock,
  ArrowRight,
  Eye,
  EyeOff,
  Fingerprint,
  Loader2,
  Mail,
  User,
  AtSign,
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

const LIBRARY_BACKDROP_URL =
  "https://images.unsplash.com/photo-1507842217343-583bb7270b66?auto=format&fit=crop&w=2000&q=80";

const BookmarkdForm = ({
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
      setErrorMsg("Enter your email or username first to unlock with a passkey.");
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

  const inputClass =
    "w-full h-10.5 pl-9.5 pr-3 rounded-lg border border-[#D8CBB6] bg-[#FFFEFA] text-sm text-[#2A1F18] placeholder:text-[#9D8C78] focus:border-[#7C2D36] focus:ring-2 focus:ring-[#7C2D36]/15 transition-all outline-none";

  const labelClass =
    "block text-[10.5px] font-semibold uppercase tracking-[0.12em] mb-1 text-[#5C493C]";

  const iconClass = "w-4 h-4 text-[#9A8976]";

  return (
    <div className="flex flex-col h-full justify-between text-[#2A1F18]">
      <div>
        {/* Chapter Header & Mode Switcher */}
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <span
            style={{ fontFamily: monoFont }}
            className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#7C2D36]"
          >
            {mode === "login" ? "Chapter I" : "Prologue"}
          </span>

          <div className="inline-flex p-0.5 rounded-lg border bg-[#EFE6D5] border-[#D8CBB6]">
            <button
              type="button"
              onClick={() => switchMode("login")}
              className={`px-3 py-1 rounded-md text-[11px] font-bold transition-all cursor-pointer ${
                mode === "login"
                  ? "bg-[#3B2B22] text-[#FAF4E8]"
                  : "text-[#6B5A4C] hover:text-[#2A1F18]"
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => switchMode("signup")}
              className={`px-3 py-1 rounded-md text-[11px] font-bold transition-all cursor-pointer ${
                mode === "signup"
                  ? "bg-[#3B2B22] text-[#FAF4E8]"
                  : "text-[#6B5A4C] hover:text-[#2A1F18]"
              }`}
            >
              New Reader
            </button>
          </div>
        </div>

        <h2
          style={{ fontFamily: titleFont }}
          className="text-2xl sm:text-3xl font-bold leading-tight mb-1"
        >
          {mode === "login" ? "Open your shelf" : "Start your library"}
        </h2>
        <p className="text-xs mb-4 text-[#6B5A4C]">
          {mode === "login"
            ? "Pick up right where you left your bookmark."
            : "Create an account for your books, notes, and streaks."}
        </p>

        {/* Ornamental Divider */}
        <div className="flex items-center gap-3 mb-4">
          <span className="h-px flex-1 bg-[#DFD2BC]" />
          <span className="text-xs select-none text-[#7C2D36]">❦</span>
          <span className="h-px flex-1 bg-[#DFD2BC]" />
        </div>

        {errorMsg && (
          <div
            role="alert"
            className="mb-3.5 px-3 py-2 rounded-lg border border-rose-200 bg-rose-50 text-rose-800 text-xs font-medium"
          >
            {errorMsg}
          </div>
        )}

        {mode === "login" ? (
          <form onSubmit={handleLoginSubmit} className="space-y-3.5">
            <div>
              <label className={labelClass}>Email or Username</label>
              <div className="relative">
                <Mail
                  className={`absolute left-3 top-1/2 -translate-y-1/2 ${iconClass}`}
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
                  className={`absolute left-3 top-1/2 -translate-y-1/2 ${iconClass}`}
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
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded cursor-pointer text-[#8C7A68] hover:text-[#2A1F18]"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full h-10.5 rounded-xl text-xs font-bold uppercase tracking-[0.16em] flex items-center justify-center gap-2 transition-all cursor-pointer disabled:opacity-60 shadow-sm bg-[#7C2D36] hover:bg-[#65232B] text-[#FAF6EC]"
            >
              {submitting ? (
                <>
                  <Loader2 size={15} className="animate-spin" />
                  <span>Opening Shelf...</span>
                </>
              ) : (
                <>
                  <span>Step Inside</span>
                  <ArrowRight size={14} />
                </>
              )}
            </button>

            {isBiometricSupported && (
              <>
                <div className="relative flex items-center py-0.5">
                  <div className="flex-grow border-t border-[#E0D4BF]" />
                  <span
                    style={{ fontFamily: monoFont }}
                    className="mx-3 text-[10px] uppercase tracking-widest text-[#9B8B78]"
                  >
                    or
                  </span>
                  <div className="flex-grow border-t border-[#E0D4BF]" />
                </div>

                <button
                  type="button"
                  onClick={handlePasskeyLogin}
                  disabled={passkeyLoading}
                  className="w-full h-10.5 rounded-xl border border-[#CBBFA8] bg-[#FAF6EC] hover:border-[#7C2D36] text-[#3B2B22] text-xs font-semibold flex items-center justify-center gap-2 transition-all cursor-pointer disabled:opacity-60"
                >
                  {passkeyLoading ? (
                    <>
                      <Loader2 size={15} className="animate-spin" />
                      <span>Checking Passkey...</span>
                    </>
                  ) : (
                    <>
                      <Fingerprint size={15} />
                      <span>Tap Passkey to Enter</span>
                    </>
                  )}
                </button>
              </>
            )}
          </form>
        ) : (
          <form onSubmit={handleSignupSubmit} className="space-y-3">
            <div>
              <label className={labelClass}>Your Name</label>
              <div className="relative">
                <User
                  className={`absolute left-3 top-1/2 -translate-y-1/2 ${iconClass}`}
                />
                <input
                  type="text"
                  autoComplete="name"
                  required
                  placeholder="How should we greet you?"
                  value={signupData.name}
                  onChange={(e) =>
                    setSignupData((prev) => ({ ...prev, name: e.target.value }))
                  }
                  className={inputClass}
                />
              </div>
            </div>

            <div>
              <label className={labelClass}>Reader Handle</label>
              <div className="relative">
                <AtSign
                  className={`absolute left-3 top-1/2 -translate-y-1/2 ${iconClass}`}
                />
                <input
                  type="text"
                  autoComplete="username"
                  required
                  minLength={3}
                  placeholder="bookworm_99"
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
                  className={`absolute left-3 top-1/2 -translate-y-1/2 ${iconClass}`}
                />
                <input
                  type="email"
                  autoComplete="email"
                  required
                  placeholder="you@example.com"
                  value={signupData.email}
                  onChange={(e) =>
                    setSignupData((prev) => ({
                      ...prev,
                      email: e.target.value,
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
                  className={`absolute left-3 top-1/2 -translate-y-1/2 ${iconClass}`}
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
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded cursor-pointer text-[#8C7A68] hover:text-[#2A1F18]"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full h-10.5 rounded-xl text-xs font-bold uppercase tracking-[0.16em] flex items-center justify-center gap-2 transition-all cursor-pointer disabled:opacity-60 shadow-sm bg-[#7C2D36] hover:bg-[#65232B] text-[#FAF6EC]"
            >
              {submitting ? (
                <>
                  <Loader2 size={15} className="animate-spin" />
                  <span>Setting Up Shelf...</span>
                </>
              ) : (
                <>
                  <span>Start Reading</span>
                  <ArrowRight size={14} />
                </>
              )}
            </button>
          </form>
        )}
      </div>

      {/* Page Folio Footer (Desktop) */}
      <div className="hidden lg:flex mt-5 pt-3 border-t border-[#2A1F18]/10 items-center justify-between text-[10px] text-[#6B5A4C]">
        <span style={{ fontFamily: titleFont }} className="italic">
          Ex Libris • Bookmark’d
        </span>
        <span style={{ fontFamily: monoFont }}>p. 2</span>
      </div>
    </div>
  );
};

const BookmarkdAuth = () => {
  const [isBiometricSupported, setIsBiometricSupported] = useState(false);

  useEffect(() => {
    setIsBiometricSupported(browserSupportsWebAuthn());
  }, []);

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

  const nookHighlights = [
    { label: "Habit Calendar", icon: CalendarIcon },
    { label: "Personal Shelf", icon: BookOpen },
    { label: "Reading Journal", icon: Feather },
    { label: "Yearly Stats", icon: BarChart3 },
  ];

  return (
    <div
      style={{ fontFamily: bodyFont }}
      className="min-h-[100dvh] lg:h-[100dvh] w-full flex flex-col justify-end lg:justify-center items-center relative p-0 lg:p-8 lg:overflow-hidden bg-[#1D130D] text-[#2A1F18] selection:bg-[#7C2D36] selection:text-[#FAF6EC]"
    >
      {/* Rich, Visible Library Bookshelf Backdrop */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
      >
        <img
          src={LIBRARY_BACKDROP_URL}
          alt=""
          className="w-full h-full object-cover object-center opacity-75"
        />
        <div className="absolute inset-0 bg-gradient-to-br from-[#1A100A]/55 via-[#24160E]/35 to-[#140B06]/65" />
      </div>

      {/* DESKTOP: Open Two-Page Hardcover Book Spread */}
      <div className="hidden lg:block relative z-10 w-full max-w-[980px] mx-auto">
        <div className="relative rounded-[22px] p-3 shadow-[0_32px_80px_rgba(0,0,0,0.65)] border border-[#4A171D] bg-gradient-to-br from-[#7C2D36] via-[#63222A] to-[#4D191F]">
          {/* Hanging Silk Bookmark Ribbon */}
          <div
            aria-hidden="true"
            className="absolute -top-2.5 left-1/2 -translate-x-1/2 z-30 drop-shadow-md"
          >
            <svg viewBox="0 0 28 56" className="w-7 h-14" fill="none">
              <path d="M2 0H26V54L14 43L2 54V0Z" className="fill-[#9B3642]" />
              <path
                d="M6 0V45M22 0V45"
                className="stroke-[#F5E6CC]/45"
                strokeWidth="1"
              />
            </svg>
          </div>

          <div className="relative grid grid-cols-2 rounded-2xl overflow-hidden border border-[#CBBFA8] bg-[#FCF8EE]">
            {/* Center Spine Crease Shadow */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 left-1/2 -translate-x-1/2 w-10 z-20 bg-gradient-to-r from-transparent via-[#8C6D46]/20 to-transparent"
            />

            {/* LEFT PAGE (Title Page / Frontispiece) */}
            <div className="p-9 xl:p-10 flex flex-col justify-between border-r border-[#2A1F18]/10">
              <div>
                <div className="flex items-center gap-2 mb-6">
                  <BookOpen size={15} className="text-[#7C2D36]" />
                  <span
                    style={{ fontFamily: monoFont }}
                    className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#7C2D36]"
                  >
                    Bookmark’d by MD
                  </span>
                </div>

                <h1
                  style={{ fontFamily: titleFont }}
                  className="inline-flex items-baseline text-6xl font-bold leading-none tracking-[-0.02em] mb-4 text-[#2A1F18]"
                >
                  <span>Bookmark</span>
                  <span className="inline-flex items-baseline mx-[1px]">
                    <svg
                      viewBox="0 0 16 24"
                      className="w-[20px] h-[30px] self-start mt-[6px] -rotate-6 origin-top overflow-visible shrink-0"
                      fill="none"
                      aria-hidden="true"
                    >
                      <path
                        d="M2.5 2H10.5L13.5 5V21.5L8 17.2L2.5 21.5V2Z"
                        className="fill-[#7C2D36]"
                      />
                      <path
                        d="M4.5 4.2H9.6L11.5 6.1V17.4L8 14.8L4.5 17.4V4.2Z"
                        className="stroke-[#FAF4E8]/85"
                        strokeWidth="1"
                      />
                    </svg>
                    <span className="italic font-semibold ml-[1px] text-[#7C2D36]">
                      d
                    </span>
                  </span>
                </h1>

                <p
                  style={{ fontFamily: titleFont }}
                  className="text-xl italic leading-snug mb-6 text-[#4A3B31]"
                >
                  Your quiet corner for books loved, pages turned, and thoughts
                  worth keeping.
                </p>

                <blockquote className="pl-4 border-l-2 border-[#7C2D36]/65 mb-6">
                  <p
                    style={{ fontFamily: titleFont }}
                    className="text-base italic leading-relaxed text-[#2A1F18]/90"
                  >
                    “A room without books is like a body without a soul.”
                  </p>
                  <footer
                    style={{ fontFamily: monoFont }}
                    className="mt-1 text-[9.5px] uppercase tracking-[0.18em] text-[#7C2D36]"
                  >
                    — Marcus Tullius Cicero
                  </footer>
                </blockquote>

                <div className="grid grid-cols-2 gap-2.5">
                  {nookHighlights.map(({ label, icon: Icon }) => (
                    <div
                      key={label}
                      className="flex items-center gap-2 px-3 py-2 rounded-lg border border-[#DFD2BC] bg-[#F5EFE2]/80 text-xs font-medium text-[#3B2B22]"
                    >
                      <Icon size={13} className="text-[#7C2D36]" />
                      <span>{label}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="mt-5 pt-3 border-t border-[#2A1F18]/10 flex items-center justify-between text-[10px] text-[#6B5A4C]">
                <span style={{ fontFamily: monoFont }}>p. 1</span>
                <span style={{ fontFamily: titleFont }} className="italic">
                  Keep turning pages
                </span>
              </div>
            </div>

            {/* RIGHT PAGE (Sign In / Sign Up Form) */}
            <div className="p-9 xl:p-10">
              <BookmarkdForm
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

      {/* MOBILE / TABLET (< lg): Top Brand Intro + Bottom-Anchored Book Sheet */}
      <div className="lg:hidden relative z-10 w-full min-h-[100dvh] flex flex-col justify-between">
        {/* Top Hero over Library Backdrop */}
        <div className="w-full max-w-md mx-auto px-4 pt-6 pb-4 text-center">
          <div className="rounded-2xl px-5 py-4 bg-[#180F09]/82 border border-[#F5E6CC]/20 backdrop-blur-md shadow-xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#2A1B12]/90 border border-[#D9B675]/35 mb-2.5">
              <BookOpen size={12} className="text-[#D9B675]" />
              <span
                style={{ fontFamily: monoFont }}
                className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#F5E6CC]"
              >
                Bookmark’d by MD
              </span>
            </div>

            <h1
              style={{ fontFamily: titleFont }}
              className="flex items-baseline justify-center text-5xl font-bold leading-none tracking-[-0.02em] mb-2 text-[#FAF4E8]"
            >
              <span>Bookmark</span>
              <span className="inline-flex items-baseline mx-[1px]">
                <svg
                  viewBox="0 0 16 24"
                  className="w-[15px] h-[22px] self-start mt-[4px] -rotate-6 origin-top overflow-visible shrink-0"
                  fill="none"
                  aria-hidden="true"
                >
                  <path
                    d="M2.5 2H10.5L13.5 5V21.5L8 17.2L2.5 21.5V2Z"
                    className="fill-[#D97782]"
                  />
                  <path
                    d="M4.5 4.2H9.6L11.5 6.1V17.4L8 14.8L4.5 17.4V4.2Z"
                    className="stroke-[#FAF4E8]/85"
                    strokeWidth="1"
                  />
                </svg>
                <span className="italic font-semibold ml-[1px] text-[#D9B675]">
                  d
                </span>
              </span>
            </h1>

            <p
              style={{ fontFamily: titleFont }}
              className="text-[15px] italic leading-snug text-[#F5E6CC]/95 max-w-xs mx-auto"
            >
              Your quiet corner for books loved, pages turned, and thoughts worth
              keeping.
            </p>
          </div>
        </div>

        {/* Bottom-Anchored Book-Page Sheet */}
        <div className="w-full max-w-md mx-auto mt-auto">
          <div className="rounded-t-3xl rounded-b-none pt-2 px-2 pb-0 shadow-[0_-16px_50px_rgba(0,0,0,0.6)] border-t border-x border-b-0 border-[#4A171D] bg-[#63222A]">
            <div className="rounded-t-2xl rounded-b-none border-t border-x border-b-0 border-[#CBBFA8] bg-[#FCF8EE] p-5 pb-7 sm:p-6 sm:pb-8">
              <BookmarkdForm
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
    </div>
  );
};

export default BookmarkdAuth;
