import React, { useState, useEffect, useCallback, useRef } from "react";
import {
  BookOpen,
  Scale,
  Sparkles,
  Flame,
  Lock,
  ArrowRight,
  Eye,
  EyeOff,
  Fingerprint,
  Loader2,
  Mail,
  User,
  AtSign,
  ArrowLeft,
  KeyRound,
} from "lucide-react";
import { useNavigate, useSearchParams } from "react-router-dom";
import {
  browserSupportsWebAuthn,
  startAuthentication,
} from "@simplewebauthn/browser";
import { toast } from "sonner";
import { useAuth } from "../../../shared/hooks/useAuth";
import { useApi } from "../../../shared/hooks/useApi";
import "../styles/theme.css";
import "../styles/font.css";
import "../styles/auth-feature.css";

const WIDE_KITCHEN_PHOTO =
  "https://images.unsplash.com/photo-1556910103-1c02745aae4d?auto=format&fit=crop&w=1800&q=85";

const KITCHEN_FEATURES = [
  {
    icon: BookOpen,
    label: "Recipe Book",
    detail: "Organize family dishes in one place",
  },
  {
    icon: Scale,
    label: "Serving Adjuster",
    detail: "Scale ingredients for any table",
  },
  {
    icon: Sparkles,
    label: "Pantry Match",
    detail: "Cook with what you have on hand",
  },
  {
    icon: Flame,
    label: "Cook Mode",
    detail: "Hands-free steps and built-in timers",
  },
];

const SousChefAuth = () => {
  const [isBiometricSupported] = useState(() => browserSupportsWebAuthn());
  const { login, isAuthenticated, loading } = useAuth();
  const { request } = useApi();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const initialResetToken = searchParams.get("resetToken") || "";

  const [mode, setMode] = useState(initialResetToken ? "reset" : "login");
  const [recoveryTab, setRecoveryTab] = useState("password");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [passkeyLoading, setPasskeyLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [infoMsg, setInfoMsg] = useState("");
  const [invalidField, setInvalidField] = useState("");
  const [showTokenInput, setShowTokenInput] = useState(!initialResetToken);

  const [loginData, setLoginData] = useState({
    identifier: "",
    password: "",
  });

  const [signupData, setSignupData] = useState({
    name: "",
    username: "",
    email: "",
    password: "",
    confirmPassword: "",
  });

  const [recoveryData, setRecoveryData] = useState({
    identifier: "",
    email: "",
    token: initialResetToken,
    password: "",
    confirmPassword: "",
  });

  const loginIdRef = useRef(null);
  const loginPwRef = useRef(null);
  const signupNameRef = useRef(null);
  const signupHandleRef = useRef(null);
  const signupEmailRef = useRef(null);
  const signupPwRef = useRef(null);
  const signupConfirmRef = useRef(null);
  const recIdRef = useRef(null);
  const recEmailRef = useRef(null);
  const resetTokenRef = useRef(null);
  const resetPwRef = useRef(null);
  const resetConfirmRef = useRef(null);
  const errorAlertRef = useRef(null);
  const passTabRef = useRef(null);
  const userTabRef = useRef(null);

  const busy = submitting || passkeyLoading;
  const targetHome = "/sous-chef/recipes";

  const handleNavigation = useCallback(() => {
    navigate(targetHome, { replace: true });
  }, [navigate, targetHome]);

  useEffect(() => {
    if (!loading && isAuthenticated) {
      handleNavigation();
    }
  }, [loading, isAuthenticated, handleNavigation]);

  const handleAuthSuccess = (authRes, { skipToast = false } = {}) => {
    if (authRes?.token && authRes?.user) {
      login(authRes.user, authRes.token);
      if (!skipToast) {
        toast.success(`Welcome to Sous Chef, ${authRes.user.name}.`);
      }
      handleNavigation();
      return true;
    }
    return false;
  };

  const switchMode = (nextMode) => {
    setMode(nextMode);
    setErrorMsg("");
    setInfoMsg("");
    setInvalidField("");
    setShowPassword(false);
    setShowConfirmPassword(false);
    if (nextMode === "forgot") {
      setRecoveryData((prev) => ({
        ...prev,
        identifier: prev.identifier || loginData.identifier.trim(),
      }));
    }
    if (nextMode !== "reset") {
      setRecoveryData((prev) => ({ ...prev, token: "" }));
      setShowTokenInput(true);
      if (searchParams.has("resetToken")) {
        const next = new URLSearchParams(searchParams);
        next.delete("resetToken");
        setSearchParams(next, { replace: true });
      }
    } else {
      setShowTokenInput(!recoveryData.token);
    }
  };

  const clearFieldError = (fieldKey) => {
    if (invalidField === fieldKey) {
      setInvalidField("");
      setErrorMsg("");
    }
  };

  const failValidation = (field, message, ref) => {
    setInvalidField(field);
    setErrorMsg(message);
    ref?.current?.focus();
  };

  const failServer = (message) => {
    setErrorMsg(message);
    requestAnimationFrame(() => errorAlertRef.current?.focus());
  };

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    if (busy) return;

    const identifier = loginData.identifier.trim();
    if (!identifier) {
      failValidation(
        "login-id",
        "Enter your email or chef handle.",
        loginIdRef
      );
      return;
    }
    if (!loginData.password) {
      failValidation("login-pw", "Enter your password.", loginPwRef);
      return;
    }

    setSubmitting(true);
    setErrorMsg("");
    setInvalidField("");
    try {
      const res = await request("/recipes/auth/login", "POST", {
        identifier,
        password: loginData.password,
      });
      if (!handleAuthSuccess(res)) {
        failServer("Sign-in did not return a valid session. Please try again.");
      }
    } catch (err) {
      failServer(err.message || "Invalid credentials.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleSignupSubmit = async (e) => {
    e.preventDefault();
    if (busy) return;

    const trimmedName = signupData.name.trim();
    const trimmedUsername = signupData.username.trim().toLowerCase();
    const trimmedEmail = signupData.email.trim().toLowerCase();

    if (trimmedName.length < 2) {
      failValidation(
        "signup-name",
        "Enter your name (at least 2 characters).",
        signupNameRef
      );
      return;
    }
    if (!/^[a-z0-9._-]{3,32}$/.test(trimmedUsername)) {
      failValidation(
        "signup-handle",
        "Handle must be 3–32 characters using letters, numbers, dots, underscores, or hyphens.",
        signupHandleRef
      );
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      failValidation(
        "signup-email",
        "Enter a valid email address.",
        signupEmailRef
      );
      return;
    }
    if (signupData.password.length < 6) {
      failValidation(
        "signup-pw",
        "Password must be at least 6 characters.",
        signupPwRef
      );
      return;
    }
    if (signupData.password !== signupData.confirmPassword) {
      failValidation(
        "signup-confirm",
        "Passwords do not match.",
        signupConfirmRef
      );
      return;
    }

    setSubmitting(true);
    setErrorMsg("");
    setInvalidField("");
    try {
      const res = await request("/recipes/auth/signup", "POST", {
        name: trimmedName,
        username: trimmedUsername,
        email: trimmedEmail,
        password: signupData.password,
        confirmPassword: signupData.confirmPassword,
      });
      if (!handleAuthSuccess(res)) {
        failServer(
          "Account was created, but sign-in failed. Please sign in manually."
        );
      }
    } catch (err) {
      failServer(err.message || "Could not create account.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleForgotSubmit = async (e) => {
    e.preventDefault();
    if (busy) return;

    setErrorMsg("");
    setInfoMsg("");
    setInvalidField("");

    if (recoveryTab === "password") {
      const identifier = recoveryData.identifier.trim();
      if (!identifier) {
        failValidation(
          "rec-id",
          "Enter your email or chef handle.",
          recIdRef
        );
        return;
      }
      setSubmitting(true);
      try {
        const res = await request("/recipes/auth/forgot-password", "POST", {
          identifier,
        });
        setInfoMsg(
          res?.message ||
            "If an account matches, reset instructions have been sent."
        );
      } catch (err) {
        failServer(err.message || "Could not process recovery request.");
      } finally {
        setSubmitting(false);
      }
    } else {
      const email = recoveryData.email.trim();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        failValidation("rec-email", "Enter a valid email address.", recEmailRef);
        return;
      }
      setSubmitting(true);
      try {
        const res = await request("/recipes/auth/forgot-username", "POST", {
          email,
        });
        setInfoMsg(
          res?.message ||
            "If an account matches, your handle has been sent to that email."
        );
      } catch (err) {
        failServer(err.message || "Could not process recovery request.");
      } finally {
        setSubmitting(false);
      }
    }
  };

  const handleResetSubmit = async (e) => {
    e.preventDefault();
    if (busy) return;

    const token = recoveryData.token.trim();
    if (!token) {
      setShowTokenInput(true);
      failValidation("reset-token", "Enter your reset token.", resetTokenRef);
      return;
    }
    if (recoveryData.password.length < 6) {
      failValidation(
        "reset-pw",
        "New password must be at least 6 characters.",
        resetPwRef
      );
      return;
    }
    if (recoveryData.password !== recoveryData.confirmPassword) {
      failValidation(
        "reset-confirm",
        "Passwords do not match.",
        resetConfirmRef
      );
      return;
    }

    setSubmitting(true);
    setErrorMsg("");
    setInfoMsg("");
    setInvalidField("");
    try {
      const res = await request("/recipes/auth/reset-password", "POST", {
        token,
        password: recoveryData.password,
        confirmPassword: recoveryData.confirmPassword,
      });
      if (handleAuthSuccess(res, { skipToast: true })) {
        toast.success("Password updated. Welcome back!");
      } else {
        failServer(
          "Password reset did not return a valid session. Please sign in."
        );
      }
    } catch (err) {
      failServer(err.message || "Could not reset password.");
    } finally {
      setSubmitting(false);
    }
  };

  const handlePasskeyLogin = async () => {
    if (busy) return;

    const identifier = loginData.identifier.trim();
    if (!identifier) {
      failValidation(
        "login-id",
        "Enter your email or handle first to sign in with a passkey.",
        loginIdRef
      );
      return;
    }

    setPasskeyLoading(true);
    setErrorMsg("");
    setInvalidField("");
    try {
      const options = await request(
        "/recipes/auth/webauthn/login-options",
        "POST",
        { identifier }
      );
      const assertion = await startAuthentication(options);
      const verification = await request(
        "/recipes/auth/webauthn/login-verify",
        "POST",
        { identifier, response: assertion }
      );
      if (!handleAuthSuccess(verification)) {
        failServer(
          "Passkey verification did not return a valid session. Please try again."
        );
      }
    } catch (err) {
      if (err.name === "NotAllowedError") {
        failServer("Passkey prompt was cancelled or timed out.");
      } else {
        failServer(err.message || "Passkey sign-in failed.");
      }
    } finally {
      setPasskeyLoading(false);
    }
  };

  const getInputClass = (fieldKey, extra = "") =>
    `w-full h-11 pl-10 pr-3.5 rounded-lg border bg-white text-[15px] text-[var(--ink)] placeholder:text-stone-500 transition-colors focus:outline-2 focus:outline-transparent focus-visible:ring-2 ${
      invalidField === fieldKey
        ? "border-rose-600 focus-visible:border-rose-700 focus-visible:ring-rose-600/25"
        : "border-stone-300 focus-visible:border-[var(--mark)] focus-visible:ring-[var(--mark)]/35"
    } ${extra}`;

  const getDescribedBy = (fieldKey, baseHintId = "") => {
    const ids = [];
    if (baseHintId) ids.push(baseHintId);
    if (invalidField === fieldKey && errorMsg) ids.push("sc-auth-error");
    return ids.length ? ids.join(" ") : undefined;
  };

  const labelClass = "block text-sm font-medium text-[var(--ink)] mb-1.5";
  const iconClass = "w-4 h-4 text-stone-500";
  const textButtonFocusClass =
    "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--mark)] rounded";

  const headline =
    mode === "login"
      ? "Open your kitchen."
      : mode === "signup"
      ? "Start your recipe book."
      : mode === "reset"
      ? "Set a new password."
      : "Recover your access.";

  const leadText =
    mode === "login"
      ? "Pick up right where you left your saved recipes."
      : mode === "signup"
      ? "Store family dishes, adjust servings, and cook step by step."
      : mode === "reset"
      ? "Choose a new password for your account."
      : "Request a reset link or retrieve your chef handle.";

  if (loading) {
    return (
      <main className="min-h-[100dvh] flex items-center justify-center bg-[var(--chef-bg,#faf9f6)] text-[var(--chef-ink,#1c1917)]">
        <div
          role="status"
          className="flex items-center gap-2.5 text-sm font-medium text-stone-600"
        >
          <Loader2 size={16} className="animate-spin" aria-hidden="true" />
          <span>Opening Sous Chef...</span>
        </div>
      </main>
    );
  }

  return (
    <main className="sc-auth-stage">
      {/* Wide Atmospheric Kitchen Backdrop */}
      <div className="sc-auth-backdrop">
        <img
          src={WIDE_KITCHEN_PHOTO}
          decoding="async"
          onError={(e) => {
            e.currentTarget.style.display = "none";
          }}
          alt="Warm home kitchen counter prepared for cooking"
        />
        {/* Mobile Hero Brand Overlay */}
        <div className="min-[901px]:hidden absolute inset-x-0 bottom-7 z-10 px-5 flex items-end justify-between text-[#FAF9F6]">
          <div>
            <p className="text-xs font-medium text-amber-300">
              Shahi Rasoi · शाही रसोई
            </p>
            <p
              style={{
                fontFamily: "'Bricolage Grotesque', system-ui, sans-serif",
              }}
              className="text-3xl font-semibold tracking-[-0.03em] leading-none mt-1"
            >
              Sous Chef
            </p>
          </div>
        </div>
      </div>

      {/* Framed Broadsheet Folio Card */}
      <div className="sc-auth-folio">
        {/* Left Panel: Editorial Broadsheet Overview (Desktop) */}
        <section
          aria-label="About Sous Chef"
          className="sc-auth-editorial"
        >
          <div>
            <p className="text-xs font-semibold text-[#B45309] tracking-wide mb-3">
              Shahi Rasoi · शाही रसोई
            </p>
            <p className="sc-auth-brand-title mb-4">Sous Chef</p>
            <p className="text-[15px] text-[var(--muted)] leading-relaxed max-w-sm">
              Curate family recipes, scale servings for any table, and cook
              hands-free at the stove.
            </p>
          </div>

          <div className="my-6 py-5 border-y border-stone-300/80 grid grid-cols-1 gap-4">
            {KITCHEN_FEATURES.map((item) => (
              <div key={item.label} className="flex items-start gap-3">
                <item.icon
                  size={17}
                  className="text-[#B45309] shrink-0 mt-0.5"
                  aria-hidden="true"
                />
                <div>
                  <div className="text-sm font-semibold text-[#1C1917]">
                    {item.label}
                  </div>
                  <div className="text-xs text-[var(--muted)] mt-0.5">
                    {item.detail}
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="flex items-center justify-between text-xs text-stone-600">
            <span>Home Kitchen</span>
            <span>Est. 2026</span>
          </div>
        </section>

        {/* Right Panel: Sign-In Workspace */}
        <div className="sc-auth-workspace">
          <nav
            aria-label="Account mode"
            className="flex items-center justify-between gap-3 mb-5"
          >
            {mode === "login" || mode === "signup" ? (
              <div className="inline-flex rounded-lg p-1 bg-stone-200/75 border border-stone-300/70">
                <button
                  type="button"
                  aria-pressed={mode === "login"}
                  onClick={() => switchMode("login")}
                  className={`min-h-[44px] px-3.5 py-1.5 rounded-md text-xs font-semibold transition-colors cursor-pointer ${textButtonFocusClass} ${
                    mode === "login"
                      ? "bg-[#1C1917] text-[#FAF9F6]"
                      : "text-stone-700 hover:text-[#1C1917]"
                  }`}
                >
                  Sign in
                </button>
                <button
                  type="button"
                  aria-pressed={mode === "signup"}
                  onClick={() => switchMode("signup")}
                  className={`min-h-[44px] px-3.5 py-1.5 rounded-md text-xs font-semibold transition-colors cursor-pointer ${textButtonFocusClass} ${
                    mode === "signup"
                      ? "bg-[#1C1917] text-[#FAF9F6]"
                      : "text-stone-700 hover:text-[#1C1917]"
                  }`}
                >
                  Create account
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => switchMode("login")}
                className={`min-h-[44px] px-2 inline-flex items-center gap-1.5 text-sm font-medium text-[var(--mark)] hover:text-[#92400E] underline-offset-4 hover:underline cursor-pointer ${textButtonFocusClass}`}
              >
                <ArrowLeft size={15} aria-hidden="true" />
                <span>Back to sign in</span>
              </button>
            )}
          </nav>

          <h1 className="sc-auth-heading mb-1.5">{headline}</h1>
          <p className="text-sm text-[var(--muted)] leading-relaxed mb-5">
            {leadText}
          </p>

          {errorMsg && (
            <div
              ref={errorAlertRef}
              id="sc-auth-error"
              role="alert"
              tabIndex={-1}
              className="mb-4 px-3.5 py-2.5 rounded-lg border border-rose-200 bg-rose-50 text-rose-800 text-sm focus:outline-2 focus:outline-rose-600"
            >
              {errorMsg}
            </div>
          )}

          {infoMsg && (
            <div
              role="status"
              className="mb-4 px-3.5 py-2.5 rounded-lg border border-emerald-200 bg-emerald-50 text-emerald-900 text-sm"
            >
              {infoMsg}
            </div>
          )}

          {mode === "login" ? (
            <form onSubmit={handleLoginSubmit} noValidate className="space-y-4">
              <div>
                <label htmlFor="sc-login-id" className={labelClass}>
                  Email or handle
                </label>
                <div className="relative">
                  <Mail
                    aria-hidden="true"
                    className={`absolute left-3.5 top-1/2 -translate-y-1/2 ${iconClass}`}
                  />
                  <input
                    ref={loginIdRef}
                    id="sc-login-id"
                    type="text"
                    autoComplete="username"
                    required
                    aria-invalid={invalidField === "login-id"}
                    aria-describedby={getDescribedBy("login-id")}
                    placeholder="you@example.com or handle"
                    value={loginData.identifier}
                    onChange={(e) => {
                      setLoginData((prev) => ({
                        ...prev,
                        identifier: e.target.value,
                      }));
                      clearFieldError("login-id");
                    }}
                    className={getInputClass("login-id")}
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label
                    htmlFor="sc-login-pw"
                    className="block text-sm font-medium text-[var(--ink)]"
                  >
                    Password
                  </label>
                  <button
                    type="button"
                    onClick={() => switchMode("forgot")}
                    className={`min-h-[44px] px-1.5 -my-2 inline-flex items-center text-xs font-medium text-[var(--mark)] hover:text-[#92400E] hover:underline cursor-pointer ${textButtonFocusClass}`}
                  >
                    Forgot login?
                  </button>
                </div>
                <div className="relative">
                  <Lock
                    aria-hidden="true"
                    className={`absolute left-3.5 top-1/2 -translate-y-1/2 ${iconClass}`}
                  />
                  <input
                    ref={loginPwRef}
                    id="sc-login-pw"
                    type={showPassword ? "text" : "password"}
                    autoComplete="current-password"
                    required
                    aria-invalid={invalidField === "login-pw"}
                    aria-describedby={getDescribedBy("login-pw")}
                    placeholder="Enter your password"
                    value={loginData.password}
                    onChange={(e) => {
                      setLoginData((prev) => ({
                        ...prev,
                        password: e.target.value,
                      }));
                      clearFieldError("login-pw");
                    }}
                    className={getInputClass("login-pw", "pr-11")}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    className={`absolute right-0.5 top-1/2 -translate-y-1/2 min-h-[44px] min-w-[44px] flex items-center justify-center text-stone-500 hover:text-[var(--ink)] cursor-pointer ${textButtonFocusClass}`}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                  >
                    {showPassword ? (
                      <EyeOff size={16} aria-hidden="true" />
                    ) : (
                      <Eye size={16} aria-hidden="true" />
                    )}
                  </button>
                </div>
              </div>

              <button type="submit" disabled={busy} className="ts-button">
                {submitting ? (
                  <>
                    <Loader2
                      size={16}
                      className="animate-spin"
                      aria-hidden="true"
                    />
                    <span>Opening kitchen...</span>
                  </>
                ) : (
                  <>
                    <span>Enter kitchen</span>
                    <ArrowRight size={15} aria-hidden="true" />
                  </>
                )}
              </button>

              {isBiometricSupported && (
                <div className="space-y-1.5">
                  <button
                    type="button"
                    onClick={handlePasskeyLogin}
                    disabled={busy}
                    aria-describedby="sc-passkey-hint"
                    className="ts-button ts-button--secondary"
                  >
                    {passkeyLoading ? (
                      <>
                        <Loader2
                          size={16}
                          className="animate-spin"
                          aria-hidden="true"
                        />
                        <span>Verifying passkey...</span>
                      </>
                    ) : (
                      <>
                        <Fingerprint
                          size={16}
                          className="text-[var(--mark)]"
                          aria-hidden="true"
                        />
                        <span>Sign in with passkey</span>
                      </>
                    )}
                  </button>
                  <p
                    id="sc-passkey-hint"
                    className="text-xs text-stone-600 text-center"
                  >
                    Enter your email or handle above to unlock passkey sign-in.
                  </p>
                </div>
              )}
            </form>
          ) : mode === "signup" ? (
            <form
              onSubmit={handleSignupSubmit}
              noValidate
              className="space-y-3.5"
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label htmlFor="sc-signup-name" className={labelClass}>
                    Your name
                  </label>
                  <div className="relative">
                    <User
                      aria-hidden="true"
                      className={`absolute left-3.5 top-1/2 -translate-y-1/2 ${iconClass}`}
                    />
                    <input
                      ref={signupNameRef}
                      id="sc-signup-name"
                      type="text"
                      autoComplete="name"
                      required
                      aria-invalid={invalidField === "signup-name"}
                      aria-describedby={getDescribedBy("signup-name")}
                      placeholder="Aarav Mehta"
                      value={signupData.name}
                      onChange={(e) => {
                        setSignupData((prev) => ({
                          ...prev,
                          name: e.target.value,
                        }));
                        clearFieldError("signup-name");
                      }}
                      className={getInputClass("signup-name")}
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="sc-signup-handle" className={labelClass}>
                    Chef handle
                  </label>
                  <div className="relative">
                    <AtSign
                      aria-hidden="true"
                      className={`absolute left-3.5 top-1/2 -translate-y-1/2 ${iconClass}`}
                    />
                    <input
                      ref={signupHandleRef}
                      id="sc-signup-handle"
                      type="text"
                      autoComplete="username"
                      required
                      aria-describedby={getDescribedBy(
                        "signup-handle",
                        "sc-handle-hint"
                      )}
                      aria-invalid={invalidField === "signup-handle"}
                      placeholder="chefaarav"
                      value={signupData.username}
                      onChange={(e) => {
                        setSignupData((prev) => ({
                          ...prev,
                          username: e.target.value,
                        }));
                        clearFieldError("signup-handle");
                      }}
                      className={getInputClass("signup-handle")}
                    />
                  </div>
                  <p id="sc-handle-hint" className="mt-1 text-xs text-stone-600">
                    3–32 chars: letters, numbers, . _ -
                  </p>
                </div>
              </div>

              <div>
                <label htmlFor="sc-signup-email" className={labelClass}>
                  Email address
                </label>
                <div className="relative">
                  <Mail
                    aria-hidden="true"
                    className={`absolute left-3.5 top-1/2 -translate-y-1/2 ${iconClass}`}
                  />
                  <input
                    ref={signupEmailRef}
                    id="sc-signup-email"
                    type="email"
                    autoComplete="email"
                    required
                    aria-invalid={invalidField === "signup-email"}
                    aria-describedby={getDescribedBy("signup-email")}
                    placeholder="you@example.com"
                    value={signupData.email}
                    onChange={(e) => {
                      setSignupData((prev) => ({
                        ...prev,
                        email: e.target.value,
                      }));
                      clearFieldError("signup-email");
                    }}
                    className={getInputClass("signup-email")}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label htmlFor="sc-signup-pw" className={labelClass}>
                    Password
                  </label>
                  <div className="relative">
                    <Lock
                      aria-hidden="true"
                      className={`absolute left-3.5 top-1/2 -translate-y-1/2 ${iconClass}`}
                    />
                    <input
                      ref={signupPwRef}
                      id="sc-signup-pw"
                      type={showPassword ? "text" : "password"}
                      autoComplete="new-password"
                      required
                      minLength={6}
                      aria-invalid={invalidField === "signup-pw"}
                      aria-describedby={getDescribedBy(
                        "signup-pw",
                        "sc-signup-pw-hint"
                      )}
                      placeholder="Password"
                      value={signupData.password}
                      onChange={(e) => {
                        setSignupData((prev) => ({
                          ...prev,
                          password: e.target.value,
                        }));
                        clearFieldError("signup-pw");
                      }}
                      className={getInputClass("signup-pw", "pr-11")}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      className={`absolute right-0.5 top-1/2 -translate-y-1/2 min-h-[44px] min-w-[44px] flex items-center justify-center text-stone-500 hover:text-[var(--ink)] cursor-pointer ${textButtonFocusClass}`}
                      aria-label={
                        showPassword ? "Hide password" : "Show password"
                      }
                    >
                      {showPassword ? (
                        <EyeOff size={15} aria-hidden="true" />
                      ) : (
                        <Eye size={15} aria-hidden="true" />
                      )}
                    </button>
                  </div>
                  <p
                    id="sc-signup-pw-hint"
                    className="mt-1 text-xs text-stone-600"
                  >
                    At least 6 characters.
                  </p>
                </div>

                <div>
                  <label htmlFor="sc-signup-confirm" className={labelClass}>
                    Confirm password
                  </label>
                  <div className="relative">
                    <Lock
                      aria-hidden="true"
                      className={`absolute left-3.5 top-1/2 -translate-y-1/2 ${iconClass}`}
                    />
                    <input
                      ref={signupConfirmRef}
                      id="sc-signup-confirm"
                      type={showConfirmPassword ? "text" : "password"}
                      autoComplete="new-password"
                      required
                      minLength={6}
                      aria-invalid={invalidField === "signup-confirm"}
                      aria-describedby={getDescribedBy("signup-confirm")}
                      placeholder="Re-enter"
                      value={signupData.confirmPassword}
                      onChange={(e) => {
                        setSignupData((prev) => ({
                          ...prev,
                          confirmPassword: e.target.value,
                        }));
                        clearFieldError("signup-confirm");
                      }}
                      className={getInputClass("signup-confirm", "pr-11")}
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirmPassword((prev) => !prev)}
                      className={`absolute right-0.5 top-1/2 -translate-y-1/2 min-h-[44px] min-w-[44px] flex items-center justify-center text-stone-500 hover:text-[var(--ink)] cursor-pointer ${textButtonFocusClass}`}
                      aria-label={
                        showConfirmPassword ? "Hide password" : "Show password"
                      }
                    >
                      {showConfirmPassword ? (
                        <EyeOff size={15} aria-hidden="true" />
                      ) : (
                        <Eye size={15} aria-hidden="true" />
                      )}
                    </button>
                  </div>
                </div>
              </div>

              <button type="submit" disabled={busy} className="ts-button">
                {submitting ? (
                  <>
                    <Loader2
                      size={16}
                      className="animate-spin"
                      aria-hidden="true"
                    />
                    <span>Creating account...</span>
                  </>
                ) : (
                  <>
                    <span>Create account</span>
                    <ArrowRight size={15} aria-hidden="true" />
                  </>
                )}
              </button>
            </form>
          ) : mode === "forgot" ? (
            <div className="space-y-4">
              <div
                role="tablist"
                aria-label="Recovery method"
                onKeyDown={(e) => {
                  if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
                    e.preventDefault();
                    const nextTab =
                      recoveryTab === "password" ? "username" : "password";
                    setRecoveryTab(nextTab);
                    setErrorMsg("");
                    setInfoMsg("");
                    setInvalidField("");
                    (nextTab === "password"
                      ? passTabRef
                      : userTabRef
                    ).current?.focus();
                  }
                }}
                className="grid grid-cols-2 rounded-lg p-1 bg-stone-200/70 border border-stone-300/60"
              >
                <button
                  ref={passTabRef}
                  id="sc-tab-password"
                  type="button"
                  role="tab"
                  aria-selected={recoveryTab === "password"}
                  aria-controls="sc-recovery-panel"
                  tabIndex={recoveryTab === "password" ? 0 : -1}
                  onClick={() => {
                    setRecoveryTab("password");
                    setErrorMsg("");
                    setInfoMsg("");
                    setInvalidField("");
                  }}
                  className={`min-h-[44px] py-2 rounded-md text-xs font-semibold transition-colors cursor-pointer ${textButtonFocusClass} ${
                    recoveryTab === "password"
                      ? "bg-[var(--ink)] text-[var(--paper)]"
                      : "text-stone-700 hover:text-[var(--ink)]"
                  }`}
                >
                  Reset password
                </button>
                <button
                  ref={userTabRef}
                  id="sc-tab-username"
                  type="button"
                  role="tab"
                  aria-selected={recoveryTab === "username"}
                  aria-controls="sc-recovery-panel"
                  tabIndex={recoveryTab === "username" ? 0 : -1}
                  onClick={() => {
                    setRecoveryTab("username");
                    setErrorMsg("");
                    setInfoMsg("");
                    setInvalidField("");
                  }}
                  className={`min-h-[44px] py-2 rounded-md text-xs font-semibold transition-colors cursor-pointer ${textButtonFocusClass} ${
                    recoveryTab === "username"
                      ? "bg-[var(--ink)] text-[var(--paper)]"
                      : "text-stone-700 hover:text-[var(--ink)]"
                  }`}
                >
                  Forgot handle
                </button>
              </div>

              <div
                id="sc-recovery-panel"
                role="tabpanel"
                aria-labelledby={
                  recoveryTab === "password"
                    ? "sc-tab-password"
                    : "sc-tab-username"
                }
              >
                <form
                  onSubmit={handleForgotSubmit}
                  noValidate
                  className="space-y-4"
                >
                  {recoveryTab === "password" ? (
                    <div>
                      <label htmlFor="sc-rec-id" className={labelClass}>
                        Email or handle
                      </label>
                      <div className="relative">
                        <Mail
                          aria-hidden="true"
                          className={`absolute left-3.5 top-1/2 -translate-y-1/2 ${iconClass}`}
                        />
                        <input
                          ref={recIdRef}
                          id="sc-rec-id"
                          type="text"
                          autoComplete="username"
                          required
                          aria-invalid={invalidField === "rec-id"}
                          aria-describedby={getDescribedBy("rec-id")}
                          placeholder="you@example.com or handle"
                          value={recoveryData.identifier}
                          onChange={(e) => {
                            setRecoveryData((prev) => ({
                              ...prev,
                              identifier: e.target.value,
                            }));
                            clearFieldError("rec-id");
                          }}
                          className={getInputClass("rec-id")}
                        />
                      </div>
                    </div>
                  ) : (
                    <div>
                      <label htmlFor="sc-rec-email" className={labelClass}>
                        Email address
                      </label>
                      <div className="relative">
                        <Mail
                          aria-hidden="true"
                          className={`absolute left-3.5 top-1/2 -translate-y-1/2 ${iconClass}`}
                        />
                        <input
                          ref={recEmailRef}
                          id="sc-rec-email"
                          type="email"
                          autoComplete="email"
                          required
                          aria-invalid={invalidField === "rec-email"}
                          aria-describedby={getDescribedBy("rec-email")}
                          placeholder="you@example.com"
                          value={recoveryData.email}
                          onChange={(e) => {
                            setRecoveryData((prev) => ({
                              ...prev,
                              email: e.target.value,
                            }));
                            clearFieldError("rec-email");
                          }}
                          className={getInputClass("rec-email")}
                        />
                      </div>
                    </div>
                  )}

                  <button type="submit" disabled={busy} className="ts-button">
                    {submitting ? (
                      <>
                        <Loader2
                          size={16}
                          className="animate-spin"
                          aria-hidden="true"
                        />
                        <span>Sending...</span>
                      </>
                    ) : (
                      <>
                        <span>
                          {recoveryTab === "password"
                            ? "Send reset link"
                            : "Send my handle"}
                        </span>
                        <ArrowRight size={15} aria-hidden="true" />
                      </>
                    )}
                  </button>

                  {recoveryTab === "password" && (
                    <button
                      type="button"
                      onClick={() => switchMode("reset")}
                      className={`w-full min-h-[44px] py-2 text-center text-xs font-medium text-[var(--mark)] hover:text-[#92400E] hover:underline cursor-pointer ${textButtonFocusClass}`}
                    >
                      Already have a reset code? Enter it here
                    </button>
                  )}
                </form>
              </div>
            </div>
          ) : (
            <form
              onSubmit={handleResetSubmit}
              noValidate
              className="space-y-3.5"
            >
              {!showTokenInput && recoveryData.token ? (
                <div className="flex items-center justify-between gap-3 rounded-lg border border-stone-200 bg-stone-100/80 px-3.5 py-2.5 text-xs text-stone-700">
                  <span>Using reset link from your email.</span>
                  <button
                    type="button"
                    onClick={() => setShowTokenInput(true)}
                    className={`min-h-[44px] px-2 font-medium text-[var(--mark)] hover:underline cursor-pointer ${textButtonFocusClass}`}
                  >
                    Edit code
                  </button>
                </div>
              ) : (
                <div>
                  <label htmlFor="sc-reset-token" className={labelClass}>
                    Reset code
                  </label>
                  <div className="relative">
                    <KeyRound
                      aria-hidden="true"
                      className={`absolute left-3.5 top-1/2 -translate-y-1/2 ${iconClass}`}
                    />
                    <input
                      ref={resetTokenRef}
                      id="sc-reset-token"
                      type="text"
                      required
                      aria-invalid={invalidField === "reset-token"}
                      aria-describedby={getDescribedBy("reset-token")}
                      placeholder="Paste the code from your recovery email"
                      value={recoveryData.token}
                      onChange={(e) => {
                        setRecoveryData((prev) => ({
                          ...prev,
                          token: e.target.value,
                        }));
                        clearFieldError("reset-token");
                      }}
                      className={getInputClass("reset-token")}
                    />
                  </div>
                </div>
              )}

              <div>
                <label htmlFor="sc-reset-pw" className={labelClass}>
                  New password
                </label>
                <div className="relative">
                  <Lock
                    aria-hidden="true"
                    className={`absolute left-3.5 top-1/2 -translate-y-1/2 ${iconClass}`}
                  />
                  <input
                    ref={resetPwRef}
                    id="sc-reset-pw"
                    type={showPassword ? "text" : "password"}
                    autoComplete="new-password"
                    required
                    minLength={6}
                    aria-invalid={invalidField === "reset-pw"}
                    aria-describedby={getDescribedBy(
                      "reset-pw",
                      "sc-reset-pw-hint"
                    )}
                    placeholder="New password"
                    value={recoveryData.password}
                    onChange={(e) => {
                      setRecoveryData((prev) => ({
                        ...prev,
                        password: e.target.value,
                      }));
                      clearFieldError("reset-pw");
                    }}
                    className={getInputClass("reset-pw", "pr-11")}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    className={`absolute right-0.5 top-1/2 -translate-y-1/2 min-h-[44px] min-w-[44px] flex items-center justify-center text-stone-500 hover:text-[var(--ink)] cursor-pointer ${textButtonFocusClass}`}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                  >
                    {showPassword ? (
                      <EyeOff size={15} aria-hidden="true" />
                    ) : (
                      <Eye size={15} aria-hidden="true" />
                    )}
                  </button>
                </div>
                <p id="sc-reset-pw-hint" className="mt-1 text-xs text-stone-600">
                  At least 6 characters.
                </p>
              </div>

              <div>
                <label htmlFor="sc-reset-confirm" className={labelClass}>
                  Confirm new password
                </label>
                <div className="relative">
                  <Lock
                    aria-hidden="true"
                    className={`absolute left-3.5 top-1/2 -translate-y-1/2 ${iconClass}`}
                  />
                  <input
                    ref={resetConfirmRef}
                    id="sc-reset-confirm"
                    type={showConfirmPassword ? "text" : "password"}
                    autoComplete="new-password"
                    required
                    minLength={6}
                    aria-invalid={invalidField === "reset-confirm"}
                    aria-describedby={getDescribedBy("reset-confirm")}
                    placeholder="Re-enter new password"
                    value={recoveryData.confirmPassword}
                    onChange={(e) => {
                      setRecoveryData((prev) => ({
                        ...prev,
                        confirmPassword: e.target.value,
                      }));
                      clearFieldError("reset-confirm");
                    }}
                    className={getInputClass("reset-confirm", "pr-11")}
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword((prev) => !prev)}
                    className={`absolute right-0.5 top-1/2 -translate-y-1/2 min-h-[44px] min-w-[44px] flex items-center justify-center text-stone-500 hover:text-[var(--ink)] cursor-pointer ${textButtonFocusClass}`}
                    aria-label={
                      showConfirmPassword ? "Hide password" : "Show password"
                    }
                  >
                    {showConfirmPassword ? (
                      <EyeOff size={15} aria-hidden="true" />
                    ) : (
                      <Eye size={15} aria-hidden="true" />
                    )}
                  </button>
                </div>
              </div>

              <button type="submit" disabled={busy} className="ts-button">
                {submitting ? (
                  <>
                    <Loader2
                      size={16}
                      className="animate-spin"
                      aria-hidden="true"
                    />
                    <span>Updating...</span>
                  </>
                ) : (
                  <>
                    <span>Reset &amp; sign in</span>
                    <ArrowRight size={15} aria-hidden="true" />
                  </>
                )}
              </button>
            </form>
          )}
        </div>
      </div>
    </main>
  );
};

export default SousChefAuth;
