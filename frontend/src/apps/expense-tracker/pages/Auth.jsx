import React, { useState, useEffect, useCallback, useRef } from "react";
import {
  ReceiptIndianRupee,
  Wallet,
  PieChart,
  History,
  ShieldCheck,
  Lock,
  ArrowRight,
  Eye,
  EyeOff,
  Fingerprint,
  Loader2,
  Mail,
  AtSign,
  ArrowLeft,
  KeyRound,
  ChevronDown,
  Check,
  IndianRupee,
} from "lucide-react";
import { useNavigate, useSearchParams } from "react-router-dom";
import {
  browserSupportsWebAuthn,
  startAuthentication,
} from "@simplewebauthn/browser";
import { toast } from "sonner";
import { useAuth } from "../../../shared/hooks/useAuth";
import { useApi } from "../../../shared/hooks/useApi";
import AuthTransitionOverlay from "../components/AuthTransitionOverlay";

const ACCOUNT_BACKDROP_URL =
  "https://images.unsplash.com/photo-1580519542036-c47de6196ba5?auto=format&fit=crop&w=2000&q=80";

const KharchaForm = ({
  serifFont,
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

  const [dropdownUsers, setDropdownUsers] = useState([]);
  const [loadingUsers, setLoadingUsers] = useState(true);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);

  const [loginData, setLoginData] = useState({
    identifier: "",
    password: "",
  });

  const [recoveryData, setRecoveryData] = useState({
    identifier: "",
    email: "",
    token: initialResetToken,
    password: "",
    confirmPassword: "",
  });

  useEffect(() => {
    let active = true;
    setLoadingUsers(true);
    request("/spending/auth/users", "GET")
      .then((data) => {
        if (active && Array.isArray(data)) {
          setDropdownUsers(data);
        }
      })
      .catch(() => {
        if (active) setDropdownUsers([]);
      })
      .finally(() => {
        if (active) setLoadingUsers(false);
      });
    return () => {
      active = false;
    };
  }, [request]);

  useEffect(() => {
    if (!isDropdownOpen) return;
    const handleOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setIsDropdownOpen(false);
      }
    };
    const handleKey = (e) => {
      if (e.key === "Escape") setIsDropdownOpen(false);
    };
    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("keydown", handleKey);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("keydown", handleKey);
    };
  }, [isDropdownOpen]);

  const selectedDropdownUser = dropdownUsers.find(
    (u) => u.username === loginData.identifier
  );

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
    if (!loginData.identifier.trim()) {
      setErrorMsg("Please select your family account first.");
      return;
    }
    if (!loginData.password || submitting) return;

    setSubmitting(true);
    setErrorMsg("");
    try {
      const res = await request("/spending/auth/login", "POST", {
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

  const handlePasskeyLogin = async () => {
    const identifier = loginData.identifier.trim();
    if (!identifier) {
      setErrorMsg("Select your account first to sign in with a passkey.");
      return;
    }

    setPasskeyLoading(true);
    setErrorMsg("");
    try {
      const options = await request(
        "/spending/auth/webauthn/login-options",
        "POST",
        { identifier }
      );
      const assertion = await startAuthentication(options);
      const verification = await request(
        "/spending/auth/webauthn/login-verify",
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

  const handleForgotSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return;
    setSubmitting(true);
    setErrorMsg("");
    setInfoMsg("");

    try {
      if (recoveryTab === "password") {
        const res = await request("/spending/auth/forgot-password", "POST", {
          identifier: recoveryData.identifier.trim(),
        });
        setInfoMsg(
          res?.message ||
            "If an account matches, reset instructions have been sent."
        );
      } else {
        const res = await request("/spending/auth/forgot-username", "POST", {
          email: recoveryData.email.trim(),
        });
        setInfoMsg(
          res?.message ||
            "If an account matches, your username has been sent to that email."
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
      const res = await request("/spending/auth/reset-password", "POST", {
        token: recoveryData.token.trim(),
        password: recoveryData.password,
        confirmPassword: recoveryData.confirmPassword,
      });
      if (res?.token) {
        toast.success("Password updated!");
        onAuthSuccess(res);
      }
    } catch (err) {
      setErrorMsg(err.message || "Could not reset password.");
    } finally {
      setSubmitting(false);
    }
  };

  const inputClass =
    "w-full h-11 pl-10 pr-3.5 rounded-xl border border-[#D6D3C9] bg-white text-sm text-[#1C1917] placeholder:text-stone-400 outline-none transition-all focus:border-[#15803D] focus:ring-2 focus:ring-[#15803D]/15";

  const labelClass =
    "block text-[10.5px] font-bold uppercase tracking-[0.12em] mb-1 text-stone-600";

  const iconClass = "w-4 h-4 text-stone-400";

  return (
    <div className="flex flex-col justify-between h-full">
      <div>
        {/* Account Pad Header */}
        <div className="flex items-center justify-between gap-2 mb-3.5">
          <div className="flex items-center gap-1.5">
            <IndianRupee size={13} className="text-[#15803D]" />
            <span
              style={{ fontFamily: monoFont }}
              className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#15803D]"
            >
              {mode === "login"
                ? "Member Access"
                : mode === "reset"
                ? "Reset Key"
                : "Account Help"}
            </span>
          </div>

          {mode === "login" ? (
            <span
              style={{ fontFamily: monoFont }}
              className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-emerald-700/10 text-[#15803D] border border-emerald-700/20"
            >
              <ShieldCheck size={11} />
              Invite Only
            </span>
          ) : (
            <button
              type="button"
              onClick={() => switchMode("login")}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#15803D] hover:underline cursor-pointer"
            >
              <ArrowLeft size={12} />
              <span>Back to Sign In</span>
            </button>
          )}
        </div>

        <h2
          style={{ fontFamily: serifFont }}
          className="text-2xl sm:text-[28px] font-bold leading-tight text-[#1C1917] mb-1"
        >
          {mode === "login"
            ? "Open your accounts"
            : mode === "reset"
            ? "Set a new password"
            : "Recover your access"}
        </h2>
        <p className="text-xs mb-3.5 text-stone-600">
          {mode === "login"
            ? "Select your name to check wallets, expenses, and budgets."
            : mode === "reset"
            ? "Enter your reset token and choose a new password."
            : "Find your username or request a password reset."}
        </p>

        {/* Ruled Account Divider */}
        <div className="border-t-2 border-b border-[#15803D]/25 h-1.5 mb-4" />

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
              <label className={labelClass}>
                {loadingUsers || dropdownUsers.length > 0
                  ? "Select Family Member"
                  : "Username or Email"}
              </label>
              <div className="relative">
                <AtSign
                  className={`absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none z-10 ${iconClass}`}
                />
                {loadingUsers || dropdownUsers.length > 0 ? (
                  <div ref={dropdownRef} className="relative">
                    <button
                      type="button"
                      disabled={loadingUsers}
                      onClick={() => setIsDropdownOpen((prev) => !prev)}
                      aria-haspopup="listbox"
                      aria-expanded={isDropdownOpen}
                      className={`${inputClass} pr-10 text-left flex items-center justify-between cursor-pointer ${
                        selectedDropdownUser
                          ? "text-[#1C1917] font-semibold"
                          : "text-stone-400"
                      }`}
                    >
                      <span className="truncate">
                        {loadingUsers
                          ? "Loading members..."
                          : selectedDropdownUser
                          ? `${selectedDropdownUser.name} (@${selectedDropdownUser.username})`
                          : "Choose your name..."}
                      </span>
                    </button>
                    <ChevronDown
                      size={16}
                      className={`absolute right-3.5 top-1/2 -translate-y-1/2 text-stone-400 pointer-events-none transition-transform duration-150 ${
                        isDropdownOpen ? "rotate-180 text-[#15803D]" : ""
                      }`}
                    />

                    {isDropdownOpen && !loadingUsers && (
                      <div
                        role="listbox"
                        className="absolute left-0 right-0 mt-1.5 max-h-56 overflow-y-auto rounded-xl bg-white border border-stone-200 shadow-[0_14px_32px_rgba(28,25,23,0.16)] p-1.5 z-50"
                      >
                        {dropdownUsers.map((u) => {
                          const isSelected = u.username === loginData.identifier;
                          const initials = (u.name || u.username || "U")
                            .trim()
                            .split(/\s+/)
                            .map((n) => n[0])
                            .join("")
                            .slice(0, 2)
                            .toUpperCase();
                          return (
                            <button
                              key={u._id || u.username}
                              type="button"
                              role="option"
                              aria-selected={isSelected}
                              onClick={() => {
                                setLoginData((prev) => ({
                                  ...prev,
                                  identifier: u.username,
                                }));
                                setIsDropdownOpen(false);
                              }}
                              className={`w-full flex items-center justify-between gap-2.5 px-2.5 py-2 rounded-lg text-left transition-colors cursor-pointer ${
                                isSelected
                                  ? "bg-[#15803D]/10 text-[#143326]"
                                  : "hover:bg-stone-100 text-stone-800"
                              }`}
                            >
                              <div className="flex items-center gap-2.5 min-w-0">
                                <span
                                  className={`w-7 h-7 rounded-full flex items-center justify-center text-[10px] font-bold shrink-0 ${
                                    isSelected
                                      ? "bg-[#15803D] text-white"
                                      : "bg-stone-200 text-stone-700"
                                  }`}
                                >
                                  {initials}
                                </span>
                                <div className="min-w-0">
                                  <div className="text-xs font-bold truncate">
                                    {u.name}
                                  </div>
                                  <div
                                    style={{ fontFamily: monoFont }}
                                    className="text-[10.5px] text-stone-500 truncate"
                                  >
                                    @{u.username}
                                  </div>
                                </div>
                              </div>
                              {isSelected && (
                                <Check
                                  size={15}
                                  className="text-[#15803D] shrink-0"
                                />
                              )}
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>
                ) : (
                  <input
                    type="text"
                    required
                    autoComplete="username"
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
                )}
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
                  className="text-[11px] font-semibold text-[#15803D] hover:underline cursor-pointer"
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
              className="w-full h-11 rounded-xl text-xs font-bold uppercase tracking-[0.16em] flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:opacity-60 shadow-sm bg-[#2D5A43] hover:bg-[#234735] lg:bg-[#15803D] lg:hover:bg-[#166534] text-white"
            >
              {submitting ? (
                <>
                  <Loader2 size={15} className="animate-spin" />
                  <span>Opening Accounts...</span>
                </>
              ) : (
                <>
                  <span>Open Accounts</span>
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
                  className="w-full h-11 rounded-xl border border-[#D6D3C9] bg-white hover:border-[#15803D] text-[#1C1917] text-xs font-semibold flex items-center justify-center gap-2 transition-all cursor-pointer disabled:opacity-60"
                >
                  {passkeyLoading ? (
                    <>
                      <Loader2 size={15} className="animate-spin" />
                      <span>Verifying Passkey...</span>
                    </>
                  ) : (
                    <>
                      <Fingerprint size={16} className="text-[#15803D]" />
                      <span>Tap Passkey to Enter</span>
                    </>
                  )}
                </button>
              </>
            )}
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
                    ? "bg-white text-[#15803D] shadow-2xs"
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
                    ? "bg-white text-[#15803D] shadow-2xs"
                    : "text-stone-600 hover:text-[#1C1917]"
                }`}
              >
                Forgot Username
              </button>
            </div>

            <form onSubmit={handleForgotSubmit} className="space-y-3">
              {recoveryTab === "password" ? (
                <div>
                  <label className={labelClass}>Username or Email</label>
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
                className="w-full h-11 rounded-xl text-xs font-bold uppercase tracking-[0.16em] flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:opacity-60 shadow-sm bg-[#2D5A43] hover:bg-[#234735] lg:bg-[#15803D] lg:hover:bg-[#166534] text-white"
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
                        : "Send My Username"}
                    </span>
                    <ArrowRight size={14} />
                  </>
                )}
              </button>

              {recoveryTab === "password" && (
                <button
                  type="button"
                  onClick={() => switchMode("reset")}
                  className="w-full text-center text-xs font-semibold text-[#15803D] hover:underline cursor-pointer pt-1"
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
              className="w-full h-11 rounded-xl text-xs font-bold uppercase tracking-[0.16em] flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:opacity-60 shadow-sm bg-[#2D5A43] hover:bg-[#234735] lg:bg-[#15803D] lg:hover:bg-[#166534] text-white"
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

      {/* Account Book Footer (Desktop) */}
      <div className="hidden lg:flex mt-4 pt-3 border-t border-stone-300/80 items-center justify-between text-[10px] text-stone-500">
        <span style={{ fontFamily: serifFont }} className="italic">
          Kharcha Paani • Household Accounts
        </span>
        <span style={{ fontFamily: monoFont }} className="text-[#15803D] font-bold">
          ₹ INR
        </span>
      </div>
    </div>
  );
};

const KharchaAuth = () => {
  const [isBiometricSupported] = useState(() => browserSupportsWebAuthn());

  useEffect(() => {
    const id = "kharcha-paani-sage-fonts";
    if (!document.getElementById(id)) {
      const link = document.createElement("link");
      link.id = id;
      link.rel = "stylesheet";
      link.href =
        "https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@500;600;700&family=Lora:ital,wght@0,600;0,700;1,500;1,600&family=Nunito+Sans:wght@400;500;600;700&display=swap";
      document.head.appendChild(link);
    }
  }, []);

  const { login, isAuthenticated, loading } = useAuth();
  const { request } = useApi();
  const navigate = useNavigate();

  const [loginTransition, setLoginTransition] = useState(null);
  const transitionTimerRef = useRef(null);

  const targetHome = "/expenses";

  const handleNavigation = useCallback(() => {
    navigate(targetHome, { replace: true });
  }, [navigate, targetHome]);

  useEffect(() => {
    return () => {
      if (transitionTimerRef.current) {
        clearTimeout(transitionTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (!loginTransition && !loading && isAuthenticated) {
      handleNavigation();
    }
  }, [loginTransition, loading, isAuthenticated, handleNavigation]);

  const handleAuthSuccess = (authRes) => {
    if (authRes?.token && authRes?.user) {
      setLoginTransition({ name: authRes.user.name || "" });
      transitionTimerRef.current = setTimeout(() => {
        login(authRes.user, authRes.token);
        handleNavigation();
      }, 750);
    }
  };

  const bodyFont = "'Nunito Sans', sans-serif";
  const serifFont = "'Lora', Georgia, serif";
  const monoFont = "'IBM Plex Mono', monospace";

  const khataHighlights = [
    {
      icon: Wallet,
      label: "Shared Wallets",
      sub: "Pool & member cash balances in sync",
    },
    {
      icon: History,
      label: "Daily Entries",
      sub: "Every debit, top-up & transfer logged",
    },
    {
      icon: PieChart,
      label: "Spending Breakdown",
      sub: "Monthly trends & category totals",
    },
    {
      icon: ShieldCheck,
      label: "Private Family Access",
      sub: "Invite-only accounts with passkeys",
    },
  ];

  return (
    <div
      style={{ fontFamily: bodyFont }}
      className="h-[100dvh] w-full flex flex-col justify-end lg:justify-center items-center relative p-0 lg:p-8 overflow-hidden bg-[#F5F4F0] text-[#1C1917] selection:bg-[#15803D] selection:text-white"
    >
      <AuthTransitionOverlay
        isVisible={Boolean(loginTransition)}
        mode="login"
        userName={loginTransition?.name || ""}
      />
      {/* Light, Balanced Currency Backdrop */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
      >
        <img
          src={ACCOUNT_BACKDROP_URL}
          alt=""
          className="hidden lg:block w-full h-full object-cover object-center opacity-70 saturate-90"
        />
        <img
          src={ACCOUNT_BACKDROP_URL}
          alt=""
          className="lg:hidden w-full h-[58dvh] object-cover object-center opacity-65 saturate-90"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#FAF9F6]/45 via-[#F5F4F0]/35 to-[#EAE8E1]/55" />
      </div>

      {/* DESKTOP (lg+): Authentic Engraved Indian Banknote */}
      <div className="hidden lg:block relative z-10 w-full max-w-[1000px] mx-auto">
        <div className="relative rounded-lg p-2 shadow-[0_28px_75px_rgba(20,51,38,0.32)] border border-[#143326]/40 bg-[#DDE6DD]">
          {/* Outer Engraved Banknote Border */}
          <div className="relative rounded-[4px] border-2 border-[#143326]/65 bg-[#E9F0E8] overflow-hidden">
            {/* Tactile Left & Right Bleed-Line Stripes (Signature of Indian Notes) */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-6 left-0 w-2 z-30 flex flex-col justify-between"
            >
              {Array.from({ length: 7 }).map((_, i) => (
                <span key={i} className="h-1.5 w-full bg-[#143326]/70" />
              ))}
            </div>
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-6 right-0 w-2 z-30 flex flex-col justify-between"
            >
              {Array.from({ length: 7 }).map((_, i) => (
                <span key={i} className="h-1.5 w-full bg-[#143326]/70" />
              ))}
            </div>

            <div className="relative grid grid-cols-12">
              {/* Vertical Metallic Security Thread */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-0 left-7/12 -translate-x-1/2 z-20 w-2.5 bg-gradient-to-b from-emerald-700/30 via-amber-300/50 to-emerald-800/30 border-x border-[#143326]/20 flex flex-col justify-around items-center py-2"
              >
                {Array.from({ length: 9 }).map((_, idx) => (
                  <span
                    key={idx}
                    className="w-1.5 h-4 rounded-[1px] bg-gradient-to-b from-amber-200/90 via-emerald-300/80 to-amber-200/90 shadow-2xs"
                  />
                ))}
              </div>

              {/* LEFT PANEL (7 cols): Engraved Banknote Face */}
              <div className="col-span-7 pl-7 pr-8 py-7 xl:pl-8 xl:pr-10 xl:py-8 bg-gradient-to-br from-[#DCE8DC] via-[#E8F0E7] to-[#D4E2D5] text-[#143326] flex flex-col justify-between relative overflow-hidden">
                {/* Engraved Guilloché Rosette SVG Watermark */}
                <svg
                  aria-hidden="true"
                  viewBox="0 0 240 240"
                  className="pointer-events-none absolute -right-10 top-1/2 -translate-y-1/2 w-72 h-72 text-[#15803D]/[0.09]"
                  fill="none"
                >
                  <circle cx="120" cy="120" r="108" stroke="currentColor" strokeWidth="1.5" strokeDasharray="4 4" />
                  <circle cx="120" cy="120" r="90" stroke="currentColor" strokeWidth="1" />
                  <circle cx="120" cy="120" r="72" stroke="currentColor" strokeWidth="1.5" strokeDasharray="2 3" />
                  <circle cx="120" cy="120" r="54" stroke="currentColor" strokeWidth="1" />
                  <path d="M120 12V228M12 120H228M44 44L196 196M196 44L44 196" stroke="currentColor" strokeWidth="0.75" />
                </svg>

                {/* Top Banknote Header Bar */}
                <div className="relative z-10 flex items-start justify-between gap-3 border-b border-[#143326]/20 pb-3">
                  <div>
                    <div
                      style={{ fontFamily: monoFont }}
                      className="text-[10px] font-bold uppercase tracking-[0.24em] text-[#143326]"
                    >
                      Household Reserve • India
                    </div>
                    <div className="text-[10px] font-semibold tracking-wide text-stone-600">
                      GUARANTEED BY THE FAMILY LEDGER
                    </div>
                  </div>
                  <div className="text-right">
                    <span
                      style={{ fontFamily: serifFont }}
                      className="text-2xl font-bold leading-none text-[#143326]"
                    >
                      ₹100
                    </span>
                    <div
                      style={{ fontFamily: monoFont }}
                      className="text-[9.5px] font-bold text-rose-700 tracking-wider mt-0.5"
                    >
                      7KP 000108
                    </div>
                  </div>
                </div>

                {/* Center Engraved Title & Pledge */}
                <div className="relative z-10 my-5">
                  <div className="flex items-center gap-3.5 mb-2">
                    <img
                      src="/kharcha-icon-192.png"
                      alt="Kharcha Paani"
                      className="w-13 h-13 rounded-2xl object-cover shrink-0 ring-1 ring-[#143326]/20 shadow-sm"
                    />
                    <div>
                      <h1
                        style={{ fontFamily: serifFont }}
                        className="text-4xl xl:text-[44px] font-bold leading-none tracking-tight text-[#143326]"
                      >
                        Kharcha Paani
                      </h1>
                      <p
                        style={{ fontFamily: monoFont }}
                        className="text-[10px] uppercase tracking-[0.2em] text-[#15803D] font-bold mt-1"
                      >
                        एक सौ रुपये • Household Accounts
                      </p>
                    </div>
                  </div>

                  <div className="mt-4 pl-3 border-l-2 border-[#143326]/45 max-w-md">
                    <p
                      style={{ fontFamily: serifFont }}
                      className="text-[13px] italic leading-relaxed text-[#143326]/90"
                    >
                      “I promise to track every rupee, shared wallet, and monthly
                      budget with complete clarity.”
                    </p>
                    <p
                      style={{ fontFamily: monoFont }}
                      className="text-[9px] uppercase tracking-[0.18em] text-stone-600 mt-1"
                    >
                      — Family Treasurer • Invite Only
                    </p>
                  </div>

                  {/* Compact Engraved Spec Strip (replaces SaaS boxes) */}
                  <div className="mt-5 grid grid-cols-2 gap-x-4 gap-y-2 border-t border-b border-dashed border-[#143326]/25 py-3">
                    {khataHighlights.map((item) => (
                      <div key={item.label} className="flex items-center gap-2">
                        <item.icon
                          size={13}
                          className="text-[#15803D] shrink-0"
                        />
                        <span className="text-[11.5px] font-bold text-[#143326]">
                          {item.label}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Bottom Banknote Serial & Seal */}
                <div className="relative z-10 flex items-center justify-between pt-2">
                  <div>
                    <span
                      style={{ fontFamily: monoFont }}
                      className="text-xs font-bold tracking-[0.16em] text-rose-700"
                    >
                      7KP 000108
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span
                      style={{ fontFamily: monoFont }}
                      className="text-[9.5px] font-bold uppercase tracking-[0.16em] text-[#143326]/75"
                    >
                      FY 2026–27
                    </span>
                    <span className="w-6 h-6 rounded-full border border-[#143326]/40 flex items-center justify-center text-[11px] font-bold text-[#143326]">
                      ₹
                    </span>
                  </div>
                </div>
              </div>

              {/* RIGHT PANEL (5 cols): Light Watermark Window & Sign-In Form */}
              <div className="col-span-5 p-8 xl:p-9 bg-[#FAF9F6] relative">
                <KharchaForm
                  serifFont={serifFont}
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

      {/* MOBILE / TABLET (< lg): Big Centered Frosted Branding + Bottom-Anchored Cream Account Sheet */}
      <div className="lg:hidden relative z-10 w-full h-[100dvh] flex flex-col justify-between overflow-hidden">
        {/* Big, Centered High-Contrast Hero Card over Currency Backdrop */}
        <div className="flex-1 flex flex-col items-center justify-center px-5 py-4 text-center">
          <div className="w-full max-w-sm rounded-2xl bg-[#FAF9F6]/92 backdrop-blur-md border border-[#2D5A43]/25 px-5 py-5 shadow-lg">
            <img
              src="/kharcha-icon-192.png"
              alt="Kharcha Paani"
              className="w-12 h-12 rounded-2xl object-cover mx-auto mb-3 ring-1 ring-[#143326]/15 shadow-sm"
            />

            <h1
              style={{ fontFamily: serifFont }}
              className="text-4xl font-bold leading-none tracking-tight text-[#143326] mb-1.5"
            >
              Kharcha Paani
            </h1>

            <p className="text-xs font-medium leading-snug text-stone-700">
              Track household wallets, daily spending, and monthly budgets.
            </p>
          </div>
        </div>

        {/* Bottom-Anchored Ruled Account Sheet */}
        <div className="w-full max-w-md mx-auto mt-auto">
          <div className="rounded-t-3xl rounded-b-none pt-1 px-1 pb-0 shadow-[0_-16px_50px_rgba(20,51,38,0.35)] bg-gradient-to-r from-[#2D5A43]/70 via-[#416D56]/60 to-[#1E3A2C]/70">
            <div className="rounded-t-[20px] rounded-b-none bg-[#FAF9F6] p-5 pb-6 sm:p-6 sm:pb-8 max-h-[73dvh] overflow-y-auto">
              <KharchaForm
                serifFont={serifFont}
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

export default KharchaAuth;
