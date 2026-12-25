import React, { useState, useEffect, useCallback } from "react";
import {
  Clapperboard,
  Star,
  ListVideo,
  BarChart3,
  Film,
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
  Ticket,
} from "lucide-react";
import { useNavigate, useSearchParams } from "react-router-dom";
import {
  browserSupportsWebAuthn,
  startAuthentication,
} from "@simplewebauthn/browser";
import { toast } from "sonner";
import { useAuth } from "../../../shared/hooks/useAuth";
import { useApi } from "../../../shared/hooks/useApi";

const CINEMA_BACKDROP_URL =
  "https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?auto=format&fit=crop&w=2000&q=80";

const CLAPPER_STRIPE_BG =
  "repeating-linear-gradient(-55deg, #DB2777 0 14px, #0F172A 14px 28px, #F59E0B 28px 34px, #0F172A 34px 48px)";

const PlottwistForm = ({
  displayFont,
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
      const res = await request("/shows/auth/login", "POST", {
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
        "Handle must be 3–32 characters using letters, numbers, dots, underscores, or hyphens."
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
      const res = await request("/shows/auth/signup", "POST", {
        name: trimmedName,
        username: trimmedUsername,
        email: trimmedEmail,
        password: signupData.password,
        confirmPassword: signupData.confirmPassword,
      });
      if (res?.token) {
        toast.success("Welcome to plottwist!");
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
        const res = await request("/shows/auth/forgot-password", "POST", {
          identifier: recoveryData.identifier.trim(),
        });
        setInfoMsg(
          res?.message ||
            "If an account matches, reset instructions have been sent."
        );
      } else {
        const res = await request("/shows/auth/forgot-username", "POST", {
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
      const res = await request("/shows/auth/reset-password", "POST", {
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
        "/shows/auth/webauthn/login-options",
        "POST",
        { identifier }
      );
      const assertion = await startAuthentication(options);
      const verification = await request(
        "/shows/auth/webauthn/login-verify",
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
    "w-full h-11 pl-10 pr-3.5 rounded-xl border border-slate-200 bg-slate-50/90 text-sm text-slate-950 placeholder:text-slate-400 outline-none transition-all focus:bg-white focus:border-pink-600 focus:ring-2 focus:ring-pink-600/15";

  const labelClass =
    "block text-[10.5px] font-bold uppercase tracking-[0.12em] mb-1 text-slate-600";

  const iconClass = "w-4 h-4 text-slate-400";

  return (
    <div className="flex flex-col justify-between h-full">
      <div>
        {/* Ticket Header & Mode Toggle */}
        <div className="flex items-center justify-between gap-2 mb-3.5">
          <div className="flex items-center gap-1.5">
            <Ticket size={13} className="text-pink-600" />
            <span
              style={{ fontFamily: monoFont }}
              className="text-[10px] font-bold uppercase tracking-[0.18em] text-pink-600"
            >
              {mode === "login"
                ? "Admit One"
                : mode === "signup"
                ? "New Pass"
                : mode === "reset"
                ? "Reset Pass"
                : "Box Office"}
            </span>
          </div>

          {mode === "login" || mode === "signup" ? (
            <div className="inline-flex rounded-lg p-0.5 bg-slate-100 border border-slate-200">
              <button
                type="button"
                onClick={() => switchMode("login")}
                className={`px-3 py-1 rounded-md text-xs font-semibold transition-all cursor-pointer ${
                  mode === "login"
                    ? "bg-white text-pink-600 shadow-2xs"
                    : "text-slate-600 hover:text-slate-950"
                }`}
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => switchMode("signup")}
                className={`px-3 py-1 rounded-md text-xs font-semibold transition-all cursor-pointer ${
                  mode === "signup"
                    ? "bg-white text-pink-600 shadow-2xs"
                    : "text-slate-600 hover:text-slate-950"
                }`}
              >
                New Viewer
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => switchMode("login")}
              className="inline-flex items-center gap-1 text-xs font-semibold text-pink-600 hover:underline cursor-pointer"
            >
              <ArrowLeft size={12} />
              <span>Back to Sign In</span>
            </button>
          )}
        </div>

        <h2
          style={{ fontFamily: displayFont }}
          className="text-2xl sm:text-[28px] font-bold leading-tight tracking-tight text-slate-950 mb-1"
        >
          {mode === "login"
            ? "Take your seat"
            : mode === "signup"
            ? "Claim your pass"
            : mode === "reset"
            ? "Set a new password"
            : "Recover your pass"}
        </h2>
        <p className="text-xs mb-3.5 text-slate-500">
          {mode === "login"
            ? "Pick up right where you left off in your watchlist."
            : mode === "signup"
            ? "Start rating shows, ranking lists, and tracking stats."
            : mode === "reset"
            ? "Enter your reset token and choose a new password."
            : "Find your handle or request a password reset."}
        </p>

        {/* Perforated Film Divider */}
        <div className="flex items-center gap-2.5 mb-3.5">
          <span className="h-px flex-1 border-t border-dashed border-slate-300" />
          <Film size={12} className="text-pink-600 shrink-0" />
          <span className="h-px flex-1 border-t border-dashed border-slate-300" />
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
              <label className={labelClass}>Email or Handle</label>
              <div className="relative">
                <Mail
                  className={`absolute left-3 top-1/2 -translate-y-1/2 ${iconClass}`}
                />
                <input
                  type="text"
                  autoComplete="username"
                  required
                  placeholder="you@example.com or @handle"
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
                <label className="block text-[10.5px] font-bold uppercase tracking-[0.12em] text-slate-600">
                  Password
                </label>
                <button
                  type="button"
                  onClick={() => switchMode("forgot")}
                  className="text-[11px] font-semibold text-pink-600 hover:underline cursor-pointer"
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
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded cursor-pointer text-slate-400 hover:text-slate-800"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full h-11 rounded-xl text-xs font-bold uppercase tracking-[0.14em] flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:opacity-60 shadow-sm bg-pink-600 hover:bg-pink-700 text-white"
            >
              {submitting ? (
                <>
                  <Loader2 size={15} className="animate-spin" />
                  <span>Rolling Film...</span>
                </>
              ) : (
                <>
                  <span>Start Watching</span>
                  <ArrowRight size={14} />
                </>
              )}
            </button>

            {isBiometricSupported && (
              <>
                <div className="relative flex items-center py-0.5">
                  <div className="flex-grow border-t border-slate-200" />
                  <span
                    style={{ fontFamily: monoFont }}
                    className="mx-3 text-[10px] uppercase tracking-widest text-slate-400"
                  >
                    or
                  </span>
                  <div className="flex-grow border-t border-slate-200" />
                </div>

                <button
                  type="button"
                  onClick={handlePasskeyLogin}
                  disabled={passkeyLoading}
                  className="w-full h-11 rounded-xl border border-slate-300 bg-slate-50 hover:border-pink-500 hover:bg-white text-slate-800 text-xs font-semibold flex items-center justify-center gap-2 transition-all cursor-pointer disabled:opacity-60"
                >
                  {passkeyLoading ? (
                    <>
                      <Loader2 size={15} className="animate-spin" />
                      <span>Verifying Passkey...</span>
                    </>
                  ) : (
                    <>
                      <Fingerprint size={16} className="text-pink-600" />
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
                <label className={labelClass}>Your Name</label>
                <div className="relative">
                  <User
                    className={`absolute left-3 top-1/2 -translate-y-1/2 ${iconClass}`}
                  />
                  <input
                    type="text"
                    autoComplete="name"
                    required
                    placeholder="Alex Mercer"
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
                <label className={labelClass}>Viewer Handle</label>
                <div className="relative">
                  <AtSign
                    className={`absolute left-3 top-1/2 -translate-y-1/2 ${iconClass}`}
                  />
                  <input
                    type="text"
                    autoComplete="username"
                    required
                    placeholder="alexwatches"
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
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded cursor-pointer text-slate-400 hover:text-slate-800"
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
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded cursor-pointer text-slate-400 hover:text-slate-800"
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
              className="w-full h-11 rounded-xl text-xs font-bold uppercase tracking-[0.14em] flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:opacity-60 shadow-sm bg-pink-600 hover:bg-pink-700 text-white mt-1"
            >
              {submitting ? (
                <>
                  <Loader2 size={15} className="animate-spin" />
                  <span>Printing Pass...</span>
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
            <div className="grid grid-cols-2 rounded-lg p-1 bg-slate-100 border border-slate-200">
              <button
                type="button"
                onClick={() => {
                  setRecoveryTab("password");
                  setErrorMsg("");
                  setInfoMsg("");
                }}
                className={`py-1.5 rounded-md text-xs font-semibold transition-all cursor-pointer ${
                  recoveryTab === "password"
                    ? "bg-white text-pink-600 shadow-2xs"
                    : "text-slate-600 hover:text-slate-950"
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
                    ? "bg-white text-pink-600 shadow-2xs"
                    : "text-slate-600 hover:text-slate-950"
                }`}
              >
                Forgot Handle
              </button>
            </div>

            <form onSubmit={handleForgotSubmit} className="space-y-3">
              {recoveryTab === "password" ? (
                <div>
                  <label className={labelClass}>Email or Handle</label>
                  <div className="relative">
                    <Mail
                      className={`absolute left-3 top-1/2 -translate-y-1/2 ${iconClass}`}
                    />
                    <input
                      type="text"
                      required
                      placeholder="you@example.com or @handle"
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
                className="w-full h-11 rounded-xl text-xs font-bold uppercase tracking-[0.14em] flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:opacity-60 shadow-sm bg-pink-600 hover:bg-pink-700 text-white"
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
                  className="w-full text-center text-xs font-semibold text-pink-600 hover:underline cursor-pointer pt-1"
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
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded cursor-pointer text-slate-400 hover:text-slate-800"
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
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded cursor-pointer text-slate-400 hover:text-slate-800"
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
              className="w-full h-11 rounded-xl text-xs font-bold uppercase tracking-[0.14em] flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:opacity-60 shadow-sm bg-pink-600 hover:bg-pink-700 text-white"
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

      {/* Ticket Stub Footer (Desktop) */}
      <div className="hidden lg:flex mt-4 pt-3 border-t border-dashed border-slate-200 items-center justify-between text-[10px] text-slate-400">
        <span style={{ fontFamily: monoFont }}>PLOTTWIST • SCREEN VAULT</span>
        <span style={{ fontFamily: monoFont }} className="text-pink-600 font-bold">
          SEAT A1
        </span>
      </div>
    </div>
  );
};

const PlottwistAuth = () => {
  const [isBiometricSupported] = useState(() => browserSupportsWebAuthn());

  useEffect(() => {
    const id = "plottwist-locked-fonts";
    if (!document.getElementById(id)) {
      const link = document.createElement("link");
      link.id = id;
      link.rel = "stylesheet";
      link.href =
        "https://fonts.googleapis.com/css2?family=Bungee&family=Space+Grotesk:wght@500;600;700&family=Space+Mono:wght@400;700&display=swap";
      document.head.appendChild(link);
    }
  }, []);

  const { login, isAuthenticated, loading } = useAuth();
  const { request } = useApi();
  const navigate = useNavigate();

  const targetHome = "/tv-rater";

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
      toast.success(`Welcome to plottwist, ${authRes.user.name}!`);
      handleNavigation();
    }
  };

  const logoFont = "'Bungee', sans-serif";
  const sansFont = "'Space Grotesk', sans-serif";
  const monoFont = "'Space Mono', monospace";

  const slateFeatures = [
    {
      icon: Star,
      label: "Decile Ratings",
      sub: "0–10 scores with full history",
    },
    {
      icon: ListVideo,
      label: "Ranked Lists",
      sub: "Top binges & weekend queues",
    },
    {
      icon: Film,
      label: "Show Catalog",
      sub: "Series, films, anime & docs",
    },
    {
      icon: BarChart3,
      label: "Viewing Stats",
      sub: "Genres, origins & hall of fame",
    },
  ];

  return (
    <div
      style={{ fontFamily: sansFont }}
      className="h-[100dvh] w-full flex flex-col justify-end lg:justify-center items-center relative p-0 lg:p-8 overflow-hidden bg-[#070912] text-slate-950 selection:bg-pink-600 selection:text-white"
    >
      {/* Atmospheric Cinema Screening Room Backdrop */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
      >
        {/* Desktop: full-bleed theater backdrop */}
        <img
          src={CINEMA_BACKDROP_URL}
          alt=""
          className="hidden lg:block w-full h-full object-cover object-center opacity-90 brightness-115 contrast-105"
        />
        {/* Mobile: frame the cinema seats in the visible upper viewport above the sheet */}
        <img
          src={CINEMA_BACKDROP_URL}
          alt=""
          className="lg:hidden w-full h-[56dvh] object-cover object-bottom opacity-95 brightness-130 contrast-110"
        />
        <div className="absolute inset-0 bg-gradient-to-br from-[#0F172A]/40 via-[#1E1B4B]/20 to-[#831843]/35" />
        {/* Warm Cinema Marquee Glow */}
        <div className="absolute -top-28 left-1/2 -translate-x-1/2 w-[820px] h-[420px] rounded-full bg-pink-500/25 blur-[130px]" />
      </div>

      {/* DESKTOP (lg+): Director's Clapperboard & Screening Pass Ticket */}
      <div className="hidden lg:block relative z-10 w-full max-w-[980px] mx-auto">
        <div className="relative rounded-[22px] p-2.5 shadow-[0_32px_90px_rgba(0,0,0,0.65)] border border-white/25 bg-[#111827]/95 backdrop-blur-xs">
          {/* Classic Clapperboard Top Slate Bar */}
          <div className="relative h-5 rounded-t-[14px] overflow-hidden mb-2 border border-slate-800 flex items-center">
            <div
              className="absolute inset-0 opacity-95"
              style={{ backgroundImage: CLAPPER_STRIPE_BG }}
            />
            <div className="relative z-10 ml-3 flex items-center gap-1.5 px-2 py-0.5 rounded bg-slate-950/90 border border-slate-700">
              <span className="w-1.5 h-1.5 rounded-full bg-pink-500 animate-pulse" />
              <span
                style={{ fontFamily: monoFont }}
                className="text-[9px] font-bold uppercase tracking-[0.2em] text-slate-200"
              >
                Take 01 • Screen Vault
              </span>
            </div>
          </div>

          {/* Two-Panel Perforated Ticket Body */}
          <div className="relative grid grid-cols-12 rounded-b-[14px] rounded-t-md overflow-hidden border border-slate-700/60">
            {/* Center Perforated Tear Line & Ticket Punches */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 left-7/12 -translate-x-1/2 z-20 flex flex-col items-center justify-between"
            >
              <span className="w-5 h-5 -mt-2.5 rounded-full bg-[#0F172A] border border-slate-700/70" />
              <span className="flex-1 border-l-2 border-dashed border-slate-500/35 my-1" />
              <span className="w-5 h-5 -mb-2.5 rounded-full bg-[#0F172A] border border-slate-700/70" />
            </div>

            {/* LEFT PANEL (7 cols): Director's Slate / Now Showing */}
            <div className="col-span-7 p-9 xl:p-10 bg-gradient-to-br from-[#161B33] via-[#1E1B3A] to-[#31122E] text-white flex flex-col justify-between relative overflow-hidden">
              {/* Subtle Filmstrip Sprocket Holes along Left Edge */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-4 left-2.5 flex flex-col justify-between opacity-25"
              >
                {Array.from({ length: 12 }).map((_, idx) => (
                  <span
                    key={idx}
                    className="w-1.5 h-2.5 rounded-[2px] bg-slate-400"
                  />
                ))}
              </div>

              <div className="pl-3">
                <div className="flex items-center gap-2.5 mb-6">
                  <div className="w-9 h-9 rounded-xl bg-pink-600 text-white flex items-center justify-center shadow-[0_4px_16px_rgba(219,39,119,0.45)]">
                    <Clapperboard size={18} strokeWidth={2.2} />
                  </div>
                  <div className="flex items-center gap-2">
                    <span
                      style={{ fontFamily: monoFont }}
                      className="text-[10px] font-bold uppercase tracking-[0.2em] text-pink-400"
                    >
                      Now Showing
                    </span>
                    <span className="text-slate-600">•</span>
                    <span
                      style={{ fontFamily: monoFont }}
                      className="text-[10px] uppercase tracking-[0.16em] text-amber-300/90"
                    >
                      Personal Cinema Ledger
                    </span>
                  </div>
                </div>

                <h1
                  style={{ fontFamily: logoFont }}
                  className="text-5xl xl:text-6xl leading-none tracking-tight text-white mb-4"
                >
                  plot<span className="text-pink-500">twist</span>
                </h1>

                <p className="text-lg font-medium leading-snug text-slate-200 mb-6 max-w-md">
                  Rate every show, rank your favorites, and curate your ultimate
                  watchlist.
                </p>

                <blockquote className="pl-4 border-l-2 border-pink-500 mb-7 max-w-md">
                  <p className="text-sm italic leading-relaxed text-slate-300">
                    “Cinema is a matter of what’s in the frame and what’s out.”
                  </p>
                  <footer
                    style={{ fontFamily: monoFont }}
                    className="mt-1 text-[9.5px] uppercase tracking-[0.18em] text-pink-400"
                  >
                    — Martin Scorsese
                  </footer>
                </blockquote>

                <div className="grid grid-cols-2 gap-2.5">
                  {slateFeatures.map((item) => (
                    <div
                      key={item.label}
                      className="px-3.5 py-2.5 rounded-xl border border-white/15 bg-white/[0.08] backdrop-blur-xs"
                    >
                      <div className="flex items-center gap-2 mb-0.5">
                        <item.icon
                          size={13}
                          className="text-pink-400 shrink-0"
                        />
                        <span className="text-xs font-bold text-white">
                          {item.label}
                        </span>
                      </div>
                      <p className="text-[11px] leading-snug text-slate-300">
                        {item.sub}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="pl-3 mt-6 pt-3 border-t border-white/10 flex items-center justify-between text-[10px] text-slate-400">
                <span style={{ fontFamily: monoFont }}>REEL 01 • 24FPS</span>
                <span
                  style={{ fontFamily: monoFont }}
                  className="text-amber-300/90"
                >
                  DIRECTOR’S CUT
                </span>
              </div>
            </div>

            {/* RIGHT PANEL (5 cols): Admit One — Screening Pass Form */}
            <div className="col-span-5 p-8 xl:p-9 bg-white">
              <PlottwistForm
                displayFont={sansFont}
                monoFont={monoFont}
                isBiometricSupported={isBiometricSupported}
                request={request}
                onAuthSuccess={handleAuthSuccess}
              />
            </div>
          </div>
        </div>
      </div>

      {/* MOBILE / TABLET (< lg): Mobile-First Marquee Header + Bottom-Anchored Screening Pass */}
      <div className="lg:hidden relative z-10 w-full h-[100dvh] flex flex-col justify-between overflow-hidden">
        {/* Top Compact Cinema Slate Intro */}
        <div className="w-full max-w-md mx-auto px-4 pt-3.5 pb-2 text-center shrink-0">
          <div className="rounded-2xl overflow-hidden bg-[#14182E]/82 border border-white/25 backdrop-blur-md shadow-xl">
            <div
              className="h-2 w-full"
              style={{ backgroundImage: CLAPPER_STRIPE_BG }}
            />
            <div className="px-4 py-3">
              <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-pink-600/20 border border-pink-400/35 mb-1.5">
                <Clapperboard size={11} className="text-pink-400" />
                <span
                  style={{ fontFamily: monoFont }}
                  className="text-[9.5px] font-bold uppercase tracking-[0.18em] text-pink-300"
                >
                  Screen Vault • Now Showing
                </span>
              </div>

              <h1
                style={{ fontFamily: logoFont }}
                className="text-3xl sm:text-4xl leading-none tracking-tight text-white mb-1"
              >
                plot<span className="text-pink-500">twist</span>
              </h1>

              <p className="text-xs leading-snug text-slate-300 max-w-xs mx-auto">
                Rate every show, rank your favorites, and curate your watchlist.
              </p>
            </div>
          </div>
        </div>

        {/* Bottom-Anchored Screening Pass Sheet */}
        <div className="w-full max-w-md mx-auto mt-auto">
          <div className="rounded-t-3xl rounded-b-none pt-1.5 px-1.5 pb-0 shadow-[0_-16px_50px_rgba(0,0,0,0.65)] bg-gradient-to-r from-pink-600 via-rose-500 to-amber-400">
            <div className="rounded-t-[20px] rounded-b-none bg-white p-5 pb-6 sm:p-6 sm:pb-8 max-h-[73dvh] overflow-y-auto">
              <PlottwistForm
                displayFont={sansFont}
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

export default PlottwistAuth;
