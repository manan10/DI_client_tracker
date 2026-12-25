import React, { useState, useEffect, useCallback } from "react";
import {
  UtensilsCrossed,
  Flame,
  Scale,
  Sparkles,
  BookOpen,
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
  ChefHat,
} from "lucide-react";
import { useNavigate, useSearchParams } from "react-router-dom";
import {
  browserSupportsWebAuthn,
  startAuthentication,
} from "@simplewebauthn/browser";
import { toast } from "sonner";
import { useAuth } from "../../../shared/hooks/useAuth";
import { useApi } from "../../../shared/hooks/useApi";

const CULINARY_GRID_IMAGES = [
  "https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?auto=format&fit=crop&w=900&q=80",
  "https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=900&q=80",
  "https://images.unsplash.com/photo-1540189549336-e6e99c3679fe?auto=format&fit=crop&w=900&q=80",
  "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=900&q=80",
  "https://images.unsplash.com/photo-1585937421612-70a008356fbe?auto=format&fit=crop&w=900&q=80",
  "https://images.unsplash.com/photo-1682264788192-9abdec90c425?auto=format&fit=crop&w=900&q=80",
];

const SousChefForm = ({
  titleFont,
  monoFont,
  isBiometricSupported,
  request,
  onAuthSuccess,
}) => {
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

  const switchMode = (nextMode) => {
    setMode(nextMode);
    setErrorMsg("");
    setInfoMsg("");
    setShowPassword(false);
    setShowConfirmPassword(false);
    if (nextMode !== "reset" && searchParams.has("resetToken")) {
      const next = new URLSearchParams(searchParams);
      next.delete("resetToken");
      setSearchParams(next, { replace: true });
    }
  };

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    if (!loginData.identifier.trim() || !loginData.password || submitting) {
      return;
    }

    setSubmitting(true);
    setErrorMsg("");
    try {
      const res = await request("/recipes/auth/login", "POST", {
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

    const trimmedName = signupData.name.trim();
    const trimmedUsername = signupData.username.trim().toLowerCase();
    const trimmedEmail = signupData.email.trim().toLowerCase();

    if (trimmedName.length < 2) {
      setErrorMsg("Please enter your name (at least 2 characters).");
      return;
    }
    if (!/^[a-z0-9._-]{3,32}$/.test(trimmedUsername)) {
      setErrorMsg(
        "Chef handle must be 3–32 characters using letters, numbers, dots, underscores, or hyphens."
      );
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setErrorMsg("Please enter a valid email address.");
      return;
    }
    if (signupData.password.length < 6) {
      setErrorMsg("Password must be at least 6 characters.");
      return;
    }
    if (signupData.password !== signupData.confirmPassword) {
      setErrorMsg("Passwords do not match.");
      return;
    }

    setSubmitting(true);
    setErrorMsg("");
    try {
      const res = await request("/recipes/auth/signup", "POST", {
        name: trimmedName,
        username: trimmedUsername,
        email: trimmedEmail,
        password: signupData.password,
        confirmPassword: signupData.confirmPassword,
      });
      if (res?.token) {
        toast.success("Welcome to Sous Chef!");
        onAuthSuccess(res);
      }
    } catch (err) {
      setErrorMsg(err.message || "Could not create account.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleForgotSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return;
    setSubmitting(true);
    setErrorMsg("");
    setInfoMsg("");

    try {
      if (recoveryTab === "password") {
        const res = await request("/recipes/auth/forgot-password", "POST", {
          identifier: recoveryData.identifier.trim(),
        });
        setInfoMsg(
          res?.message ||
            "If an account matches, reset instructions have been sent."
        );
      } else {
        const res = await request("/recipes/auth/forgot-username", "POST", {
          email: recoveryData.email.trim(),
        });
        setInfoMsg(
          res?.message ||
            "If an account matches, your handle has been sent to that email."
        );
      }
    } catch (err) {
      setErrorMsg(err.message || "Could not process recovery request.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleResetSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return;

    if (!recoveryData.token.trim()) {
      setErrorMsg("Please enter your reset token.");
      return;
    }
    if (recoveryData.password.length < 6) {
      setErrorMsg("New password must be at least 6 characters.");
      return;
    }
    if (recoveryData.password !== recoveryData.confirmPassword) {
      setErrorMsg("Passwords do not match.");
      return;
    }

    setSubmitting(true);
    setErrorMsg("");
    setInfoMsg("");
    try {
      const res = await request("/recipes/auth/reset-password", "POST", {
        token: recoveryData.token.trim(),
        password: recoveryData.password,
        confirmPassword: recoveryData.confirmPassword,
      });
      if (res?.token) {
        toast.success("Password updated. Welcome back!");
        onAuthSuccess(res);
      }
    } catch (err) {
      setErrorMsg(err.message || "Could not reset password.");
    } finally {
      setSubmitting(false);
    }
  };

  const handlePasskeyLogin = async () => {
    const identifier = loginData.identifier.trim();
    if (!identifier) {
      setErrorMsg("Enter your email or handle first to sign in with a passkey.");
      return;
    }

    setPasskeyLoading(true);
    setErrorMsg("");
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
    "w-full h-11 pl-10 pr-3.5 rounded-xl border border-stone-200 bg-white text-sm text-[#1C1917] placeholder:text-stone-400 outline-none transition-all focus:border-amber-600 focus:ring-2 focus:ring-amber-600/15";

  const labelClass =
    "block text-[10.5px] font-bold uppercase tracking-[0.12em] mb-1 text-stone-600";

  const iconClass = "w-4 h-4 text-stone-400";

  return (
    <div className="flex flex-col justify-between h-full">
      <div>
        {/* Menu Course Header & Mode Toggle */}
        <div className="flex items-center justify-between gap-2 mb-3.5">
          <div className="flex items-center gap-1.5">
            <ChefHat size={14} className="text-amber-700" />
            <span
              style={{ fontFamily: monoFont }}
              className="text-[10px] font-bold uppercase tracking-[0.18em] text-amber-800"
            >
              {mode === "login"
                ? "Welcome"
                : mode === "signup"
                ? "New Kitchen"
                : mode === "reset"
                ? "Reset Pass"
                : "Account Help"}
            </span>
          </div>

          {mode === "login" || mode === "signup" ? (
            <div className="inline-flex rounded-lg p-0.5 bg-stone-200/75 border border-stone-300/70">
              <button
                type="button"
                onClick={() => switchMode("login")}
                className={`px-3 py-1 rounded-md text-xs font-semibold transition-all cursor-pointer ${
                  mode === "login"
                    ? "bg-[#1C1917] text-amber-300 shadow-2xs"
                    : "text-stone-600 hover:text-[#1C1917]"
                }`}
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => switchMode("signup")}
                className={`px-3 py-1 rounded-md text-xs font-semibold transition-all cursor-pointer ${
                  mode === "signup"
                    ? "bg-[#1C1917] text-amber-300 shadow-2xs"
                    : "text-stone-600 hover:text-[#1C1917]"
                }`}
              >
                New Chef
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => switchMode("login")}
              className="inline-flex items-center gap-1 text-xs font-semibold text-amber-800 hover:underline cursor-pointer"
            >
              <ArrowLeft size={12} />
              <span>Back to Sign In</span>
            </button>
          )}
        </div>

        <h2
          style={{ fontFamily: titleFont }}
          className="text-2xl sm:text-3xl font-bold leading-tight text-[#1C1917] mb-1"
        >
          {mode === "login"
            ? "Open your kitchen"
            : mode === "signup"
            ? "Start your recipe book"
            : mode === "reset"
            ? "Set a new password"
            : "Recover your access"}
        </h2>
        <p className="text-xs mb-3.5 text-stone-600">
          {mode === "login"
            ? "Pick up right where you left your favorite recipes."
            : mode === "signup"
            ? "Save family recipes, adjust servings, and cook step by step."
            : mode === "reset"
            ? "Enter your reset token and choose a new password."
            : "Find your chef handle or request a password reset."}
        </p>

        {/* Culinary Broadsheet Divider */}
        <div className="flex items-center gap-3 mb-3.5">
          <span className="h-px flex-1 bg-stone-300" />
          <span className="text-xs select-none text-amber-700">✦</span>
          <span className="h-px flex-1 bg-stone-300" />
        </div>

        {errorMsg && (
          <div
            role="alert"
            className="mb-3 px-3 py-2 rounded-lg border border-rose-200 bg-rose-50 text-rose-800 text-xs font-medium"
          >
            {errorMsg}
          </div>
        )}

        {infoMsg && (
          <div
            role="status"
            className="mb-3 px-3 py-2 rounded-lg border border-emerald-200 bg-emerald-50 text-emerald-900 text-xs font-medium"
          >
            {infoMsg}
          </div>
        )}

        {mode === "login" ? (
          <form onSubmit={handleLoginSubmit} className="space-y-3.5">
            <div>
              <label className={labelClass}>Email or Chef Handle</label>
              <div className="relative">
                <Mail
                  className={`absolute left-3 top-1/2 -translate-y-1/2 ${iconClass}`}
                />
                <input
                  type="text"
                  autoComplete="username"
                  required
                  placeholder="you@example.com or handle"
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
              <div className="flex items-center justify-between mb-1">
                <label className="block text-[10.5px] font-bold uppercase tracking-[0.12em] text-stone-600">
                  Password
                </label>
                <button
                  type="button"
                  onClick={() => switchMode("forgot")}
                  className="text-[11px] font-semibold text-amber-800 hover:underline cursor-pointer"
                >
                  Forgot login?
                </button>
              </div>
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
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded cursor-pointer text-stone-400 hover:text-[#1C1917]"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full h-11 rounded-xl text-xs font-bold uppercase tracking-[0.16em] flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:opacity-60 shadow-sm bg-[#1C1917] hover:bg-stone-800 text-amber-300"
            >
              {submitting ? (
                <>
                  <Loader2 size={15} className="animate-spin" />
                  <span>Opening Kitchen...</span>
                </>
              ) : (
                <>
                  <span>Enter Kitchen</span>
                  <ArrowRight size={14} />
                </>
              )}
            </button>

            {isBiometricSupported && (
              <>
                <div className="relative flex items-center py-0.5">
                  <div className="flex-grow border-t border-stone-300/80" />
                  <span
                    style={{ fontFamily: monoFont }}
                    className="mx-3 text-[10px] uppercase tracking-widest text-stone-400"
                  >
                    or
                  </span>
                  <div className="flex-grow border-t border-stone-300/80" />
                </div>

                <button
                  type="button"
                  onClick={handlePasskeyLogin}
                  disabled={passkeyLoading}
                  className="w-full h-11 rounded-xl border border-stone-300 bg-white hover:border-amber-600 text-[#1C1917] text-xs font-semibold flex items-center justify-center gap-2 transition-all cursor-pointer disabled:opacity-60"
                >
                  {passkeyLoading ? (
                    <>
                      <Loader2 size={15} className="animate-spin" />
                      <span>Verifying Passkey...</span>
                    </>
                  ) : (
                    <>
                      <Fingerprint size={16} className="text-amber-700" />
                      <span>Tap Passkey to Enter</span>
                    </>
                  )}
                </button>
              </>
            )}
          </form>
        ) : mode === "signup" ? (
          <form onSubmit={handleSignupSubmit} className="space-y-2.5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <div>
                <label className={labelClass}>Chef Name</label>
                <div className="relative">
                  <User
                    className={`absolute left-3 top-1/2 -translate-y-1/2 ${iconClass}`}
                  />
                  <input
                    type="text"
                    autoComplete="name"
                    required
                    placeholder="Aarav Mehta"
                    value={signupData.name}
                    onChange={(e) =>
                      setSignupData((prev) => ({
                        ...prev,
                        name: e.target.value,
                      }))
                    }
                    className={inputClass}
                  />
                </div>
              </div>

              <div>
                <label className={labelClass}>Chef Handle</label>
                <div className="relative">
                  <AtSign
                    className={`absolute left-3 top-1/2 -translate-y-1/2 ${iconClass}`}
                  />
                  <input
                    type="text"
                    autoComplete="username"
                    required
                    placeholder="chefaarav"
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
            </div>

            <div>
              <label className={labelClass}>Email Address</label>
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

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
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
                    placeholder="Min. 6 chars"
                    value={signupData.password}
                    onChange={(e) =>
                      setSignupData((prev) => ({
                        ...prev,
                        password: e.target.value,
                      }))
                    }
                    className={`${inputClass} pr-9`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded cursor-pointer text-stone-400 hover:text-[#1C1917]"
                    aria-label={
                      showPassword ? "Hide password" : "Show password"
                    }
                  >
                    {showPassword ? <EyeOff size={14} /> : <Eye size={14} />}
                  </button>
                </div>
              </div>

              <div>
                <label className={labelClass}>Confirm</label>
                <div className="relative">
                  <Lock
                    className={`absolute left-3 top-1/2 -translate-y-1/2 ${iconClass}`}
                  />
                  <input
                    type={showConfirmPassword ? "text" : "password"}
                    autoComplete="new-password"
                    required
                    minLength={6}
                    placeholder="Re-enter"
                    value={signupData.confirmPassword}
                    onChange={(e) =>
                      setSignupData((prev) => ({
                        ...prev,
                        confirmPassword: e.target.value,
                      }))
                    }
                    className={`${inputClass} pr-9`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword((prev) => !prev)}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded cursor-pointer text-stone-400 hover:text-[#1C1917]"
                    aria-label={
                      showConfirmPassword ? "Hide password" : "Show password"
                    }
                  >
                    {showConfirmPassword ? (
                      <EyeOff size={14} />
                    ) : (
                      <Eye size={14} />
                    )}
                  </button>
                </div>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full h-11 rounded-xl text-xs font-bold uppercase tracking-[0.16em] flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:opacity-60 shadow-sm bg-[#1C1917] hover:bg-stone-800 text-amber-300 mt-1"
            >
              {submitting ? (
                <>
                  <Loader2 size={15} className="animate-spin" />
                  <span>Setting Up...</span>
                </>
              ) : (
                <>
                  <span>Create Account</span>
                  <ArrowRight size={14} />
                </>
              )}
            </button>
          </form>
        ) : mode === "forgot" ? (
          <div className="space-y-3.5">
            <div className="grid grid-cols-2 rounded-lg p-1 bg-stone-200/75 border border-stone-300/70">
              <button
                type="button"
                onClick={() => {
                  setRecoveryTab("password");
                  setErrorMsg("");
                  setInfoMsg("");
                }}
                className={`py-1.5 rounded-md text-xs font-semibold transition-all cursor-pointer ${
                  recoveryTab === "password"
                    ? "bg-[#1C1917] text-amber-300 shadow-2xs"
                    : "text-stone-600 hover:text-[#1C1917]"
                }`}
              >
                Reset Password
              </button>
              <button
                type="button"
                onClick={() => {
                  setRecoveryTab("username");
                  setErrorMsg("");
                  setInfoMsg("");
                }}
                className={`py-1.5 rounded-md text-xs font-semibold transition-all cursor-pointer ${
                  recoveryTab === "username"
                    ? "bg-[#1C1917] text-amber-300 shadow-2xs"
                    : "text-stone-600 hover:text-[#1C1917]"
                }`}
              >
                Forgot Handle
              </button>
            </div>

            <form onSubmit={handleForgotSubmit} className="space-y-3">
              {recoveryTab === "password" ? (
                <div>
                  <label className={labelClass}>Email or Chef Handle</label>
                  <div className="relative">
                    <Mail
                      className={`absolute left-3 top-1/2 -translate-y-1/2 ${iconClass}`}
                    />
                    <input
                      type="text"
                      required
                      placeholder="you@example.com or handle"
                      value={recoveryData.identifier}
                      onChange={(e) =>
                        setRecoveryData((prev) => ({
                          ...prev,
                          identifier: e.target.value,
                        }))
                      }
                      className={inputClass}
                    />
                  </div>
                </div>
              ) : (
                <div>
                  <label className={labelClass}>Email Address</label>
                  <div className="relative">
                    <Mail
                      className={`absolute left-3 top-1/2 -translate-y-1/2 ${iconClass}`}
                    />
                    <input
                      type="email"
                      required
                      placeholder="you@example.com"
                      value={recoveryData.email}
                      onChange={(e) =>
                        setRecoveryData((prev) => ({
                          ...prev,
                          email: e.target.value,
                        }))
                      }
                      className={inputClass}
                    />
                  </div>
                </div>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="w-full h-11 rounded-xl text-xs font-bold uppercase tracking-[0.16em] flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:opacity-60 shadow-sm bg-[#1C1917] hover:bg-stone-800 text-amber-300"
              >
                {submitting ? (
                  <>
                    <Loader2 size={15} className="animate-spin" />
                    <span>Sending...</span>
                  </>
                ) : (
                  <>
                    <span>
                      {recoveryTab === "password"
                        ? "Send Reset Link"
                        : "Send My Handle"}
                    </span>
                    <ArrowRight size={14} />
                  </>
                )}
              </button>

              {recoveryTab === "password" && (
                <button
                  type="button"
                  onClick={() => switchMode("reset")}
                  className="w-full text-center text-xs font-semibold text-amber-800 hover:underline cursor-pointer pt-1"
                >
                  Already have a reset token? Enter it here
                </button>
              )}
            </form>
          </div>
        ) : (
          <form onSubmit={handleResetSubmit} className="space-y-3">
            <div>
              <label className={labelClass}>Reset Token</label>
              <div className="relative">
                <KeyRound
                  className={`absolute left-3 top-1/2 -translate-y-1/2 ${iconClass}`}
                />
                <input
                  type="text"
                  required
                  placeholder="Paste your reset token"
                  value={recoveryData.token}
                  onChange={(e) =>
                    setRecoveryData((prev) => ({
                      ...prev,
                      token: e.target.value,
                    }))
                  }
                  className={inputClass}
                />
              </div>
            </div>

            <div>
              <label className={labelClass}>New Password</label>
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
                  value={recoveryData.password}
                  onChange={(e) =>
                    setRecoveryData((prev) => ({
                      ...prev,
                      password: e.target.value,
                    }))
                  }
                  className={`${inputClass} pr-10`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded cursor-pointer text-stone-400 hover:text-[#1C1917]"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>
            </div>

            <div>
              <label className={labelClass}>Confirm New Password</label>
              <div className="relative">
                <Lock
                  className={`absolute left-3 top-1/2 -translate-y-1/2 ${iconClass}`}
                />
                <input
                  type={showConfirmPassword ? "text" : "password"}
                  autoComplete="new-password"
                  required
                  minLength={6}
                  placeholder="Re-enter new password"
                  value={recoveryData.confirmPassword}
                  onChange={(e) =>
                    setRecoveryData((prev) => ({
                      ...prev,
                      confirmPassword: e.target.value,
                    }))
                  }
                  className={`${inputClass} pr-10`}
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword((prev) => !prev)}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded cursor-pointer text-stone-400 hover:text-[#1C1917]"
                  aria-label={
                    showConfirmPassword ? "Hide password" : "Show password"
                  }
                >
                  {showConfirmPassword ? (
                    <EyeOff size={15} />
                  ) : (
                    <Eye size={15} />
                  )}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full h-11 rounded-xl text-xs font-bold uppercase tracking-[0.16em] flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:opacity-60 shadow-sm bg-[#1C1917] hover:bg-stone-800 text-amber-300"
            >
              {submitting ? (
                <>
                  <Loader2 size={15} className="animate-spin" />
                  <span>Updating...</span>
                </>
              ) : (
                <>
                  <span>Reset & Sign In</span>
                  <ArrowRight size={14} />
                </>
              )}
            </button>
          </form>
        )}
      </div>

      {/* Menu Footer (Desktop) */}
      <div className="hidden lg:flex mt-4 pt-3 border-t border-dashed border-stone-300 items-center justify-between text-[10px] text-stone-500">
        <span style={{ fontFamily: titleFont }} className="italic">
          Shahi Rasoi • Sous Chef
        </span>
        <span style={{ fontFamily: monoFont }}>SERVED DAILY</span>
      </div>
    </div>
  );
};

const SousChefAuth = () => {
  const [isBiometricSupported] = useState(() => browserSupportsWebAuthn());

  useEffect(() => {
    const id = "sous-chef-locked-fonts";
    if (!document.getElementById(id)) {
      const link = document.createElement("link");
      link.id = id;
      link.rel = "stylesheet";
      link.href =
        "https://fonts.googleapis.com/css2?family=Fira+Code:wght@500;600;700&family=Playfair+Display:ital,wght@0,600;0,700;0,800;1,500;1,600&family=Work+Sans:wght@400;500;600;700&display=swap";
      document.head.appendChild(link);
    }
  }, []);

  const { login, isAuthenticated, loading } = useAuth();
  const { request } = useApi();
  const navigate = useNavigate();

  const targetHome = "/sous-chef/recipes";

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
      toast.success(`Welcome to Sous Chef, ${authRes.user.name}!`);
      handleNavigation();
    }
  };

  const titleFont = "'Playfair Display', Georgia, serif";
  const bodyFont = "'Work Sans', sans-serif";
  const monoFont = "'Fira Code', monospace";

  const kitchenHighlights = [
    {
      icon: BookOpen,
      label: "Recipe Book",
      sub: "Browse your dishes your way",
    },
    {
      icon: Scale,
      label: "Serving Adjuster",
      sub: "Scale ingredients for any crowd",
    },
    {
      icon: Sparkles,
      label: "Pantry Match",
      sub: "Cook with what you have",
    },
    {
      icon: Flame,
      label: "Cook Mode",
      sub: "Hands-free steps & timers",
    },
  ];

  return (
    <div
      style={{ fontFamily: bodyFont }}
      className="h-[100dvh] w-full flex flex-col justify-end lg:justify-center items-center relative p-0 lg:p-8 overflow-hidden bg-[#292018] text-[#1C1917] selection:bg-amber-600 selection:text-white"
    >
      {/* Multi-Dish Culinary Spread Backdrop */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-[#1C1917]"
      >
        {/* Desktop: 3x2 multi-dish spread */}
        <div className="hidden lg:grid grid-cols-3 grid-rows-2 gap-1.5 p-1.5 w-full h-full opacity-80 saturate-95">
          {CULINARY_GRID_IMAGES.map((src, idx) => (
            <img
              key={idx}
              src={src}
              alt=""
              className="w-full h-full object-cover rounded-sm"
            />
          ))}
        </div>
        {/* Mobile: 2x2 multi-dish spread in the upper viewport */}
        <div className="lg:hidden grid grid-cols-2 grid-rows-2 gap-1 p-1 w-full h-[58dvh] opacity-75 saturate-95">
          {CULINARY_GRID_IMAGES.slice(0, 4).map((src, idx) => (
            <img
              key={idx}
              src={src}
              alt=""
              className="w-full h-full object-cover rounded-sm"
            />
          ))}
        </div>
        <div className="absolute inset-0 bg-gradient-to-br from-[#292018]/45 via-[#1C1917]/20 to-[#451A03]/45" />
      </div>

      {/* DESKTOP (lg+): Brass-Clipped Restaurant Menu Board */}
      <div className="hidden lg:block relative z-10 w-full max-w-[980px] mx-auto">
        <div className="relative rounded-[22px] p-3 shadow-[0_32px_85px_rgba(28,25,23,0.6)] border border-amber-500/45 bg-gradient-to-br from-[#2C241E] via-[#1C1917] to-[#261E18]">
          {/* Top Brass Menu Clipboard Clasp */}
          <div
            aria-hidden="true"
            className="absolute -top-2.5 left-1/2 -translate-x-1/2 z-30 px-4 py-1 rounded-full bg-gradient-to-r from-amber-600 via-amber-400 to-amber-600 border border-amber-200/70 shadow-md flex items-center gap-2"
          >
            <span className="w-1.5 h-1.5 rounded-full bg-[#1C1917]" />
            <span
              style={{ fontFamily: monoFont }}
              className="text-[9.5px] font-bold uppercase tracking-[0.22em] text-[#1C1917]"
            >
              House Menu • Home Kitchen
            </span>
            <span className="w-1.5 h-1.5 rounded-full bg-[#1C1917]" />
          </div>

          <div className="grid grid-cols-12 gap-3 rounded-2xl overflow-hidden">
            {/* LEFT PANEL (7 cols): Classic Double-Bordered Printed Menu Card */}
            <div className="col-span-7 rounded-xl bg-[#FAF9F6] p-3.5 border border-stone-300 shadow-inner">
              <div className="h-full rounded-lg border-2 border-[#1C1917]/20 p-1">
                <div className="h-full rounded-md border border-amber-700/35 px-6 py-6 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-center gap-2 mb-3">
                      <span className="h-px w-8 bg-amber-700/50" />
                      <span
                        style={{ fontFamily: monoFont }}
                        className="text-[10px] font-bold uppercase tracking-[0.24em] text-amber-800"
                      >
                        शाही रसोई • Est. 2026
                      </span>
                      <span className="h-px w-8 bg-amber-700/50" />
                    </div>

                    <div className="text-center mb-4">
                      <h1
                        style={{ fontFamily: titleFont }}
                        className="text-5xl font-extrabold leading-none tracking-tight text-[#1C1917] mb-2"
                      >
                        SOUS CHEF
                      </h1>
                      <p
                        style={{ fontFamily: titleFont }}
                        className="text-[15px] italic text-stone-600 max-w-md mx-auto"
                      >
                        Curate family recipes, adjust servings, and cook step by
                        step.
                      </p>
                    </div>

                    <div className="flex items-center justify-center gap-3 my-4">
                      <span className="h-px flex-1 bg-stone-300" />
                      <span
                        style={{ fontFamily: monoFont }}
                        className="text-[9.5px] font-bold uppercase tracking-[0.22em] text-[#1C1917]"
                      >
                        Today’s Specials
                      </span>
                      <span className="h-px flex-1 bg-stone-300" />
                    </div>

                    {/* Dotted-Leader Restaurant Menu Items */}
                    <div className="space-y-3 my-4">
                      {kitchenHighlights.map((item, idx) => (
                        <div key={item.label} className="group">
                          <div className="flex items-baseline gap-2">
                            <span
                              style={{ fontFamily: monoFont }}
                              className="text-[10.5px] font-bold text-amber-800 shrink-0"
                            >
                              0{idx + 1}.
                            </span>
                            <span
                              style={{ fontFamily: titleFont }}
                              className="text-base font-bold text-[#1C1917] shrink-0"
                            >
                              {item.label}
                            </span>
                            <span className="flex-1 border-b border-dotted border-stone-400/80 mx-1" />
                            <item.icon
                              size={13}
                              className="text-amber-700 shrink-0 self-center"
                            />
                          </div>
                          <p className="text-[11.5px] text-stone-600 pl-6 mt-0.5">
                            {item.sub}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="pt-3 border-t border-dashed border-stone-300 flex items-center justify-between text-[10px] text-stone-500">
                    <span
                      style={{ fontFamily: titleFont }}
                      className="italic text-stone-600"
                    >
                      “Good food is the foundation of genuine happiness.”
                    </span>
                    <span
                      style={{ fontFamily: monoFont }}
                      className="text-amber-800 font-bold shrink-0 ml-2"
                    >
                      ★ CHEF’S TABLE
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* RIGHT PANEL (5 cols): Kitchen Pass Form Card */}
            <div className="col-span-5 rounded-xl bg-[#FAF9F6] p-7 xl:p-8 border border-stone-300">
              <SousChefForm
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

      {/* MOBILE / TABLET (< lg): Centered Menu Card + Bottom-Anchored Recipe Sheet */}
      <div className="lg:hidden relative z-10 w-full h-[100dvh] flex flex-col justify-between overflow-hidden">
        {/* Centered Broadsheet Menu Card */}
        <div className="flex-1 flex flex-col items-center justify-center px-5 py-4 text-center">
          <div className="w-full max-w-sm rounded-2xl bg-[#FAF9F6]/92 border border-amber-700/30 backdrop-blur-md shadow-xl px-5 py-4">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#1C1917] border border-amber-500/40 mb-2">
              <UtensilsCrossed size={11} className="text-amber-400" />
              <span
                style={{ fontFamily: monoFont }}
                className="text-[9.5px] font-bold uppercase tracking-[0.18em] text-amber-300"
              >
                शाही रसोई • Est. 2026
              </span>
            </div>

            <h1
              style={{ fontFamily: titleFont }}
              className="text-4xl font-extrabold leading-none tracking-tight text-[#1C1917] mb-1.5"
            >
              SOUS CHEF <span className="text-amber-600 text-2xl">✦</span>
            </h1>

            <p
              style={{ fontFamily: titleFont }}
              className="text-sm italic leading-snug text-stone-700"
            >
              Curate family recipes, adjust servings, and cook step by step.
            </p>
          </div>
        </div>

        {/* Bottom-Anchored Recipe Folio Sheet */}
        <div className="w-full max-w-md mx-auto mt-auto">
          <div className="rounded-t-3xl rounded-b-none pt-1.5 px-1.5 pb-0 shadow-[0_-16px_50px_rgba(28,25,23,0.45)] bg-gradient-to-r from-amber-600 via-amber-500 to-[#1C1917]">
            <div className="rounded-t-[20px] rounded-b-none bg-[#FAF9F6] p-5 pb-6 sm:p-6 sm:pb-8 max-h-[73dvh] overflow-y-auto">
              <SousChefForm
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

export default SousChefAuth;
