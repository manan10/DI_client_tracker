import React, { useState, useEffect, useCallback, useRef } from "react";
import {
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
  ChevronDown,
  Check,
} from "lucide-react";
import { useNavigate, useSearchParams } from "react-router-dom";
import {
  browserSupportsWebAuthn,
  startAuthentication,
} from "@simplewebauthn/browser";
import { toast } from "sonner";
import { useAuth } from "../../hooks/useAuth";
import { useApi } from "../../hooks/useApi";

const StandaloneAppAuth = ({
  authBasePath,
  homePath,
  brandTitle,
  brandBadge,
  tagline,
  description,
  icon: BrandIcon,
  theme,
  features = [],
  inviteOnly = false,
  usernameDropdownEndpoint = null,
}) => {
  const navigate = useNavigate();
  const { login, isAuthenticated } = useAuth();
  const { request } = useApi();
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
  const [isBiometricSupported, setIsBiometricSupported] = useState(false);
  const [dropdownUsers, setDropdownUsers] = useState([]);
  const [loadingUsers, setLoadingUsers] = useState(Boolean(usernameDropdownEndpoint));
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);

  const [loginData, setLoginData] = useState({ identifier: "", password: "" });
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

  useEffect(() => {
    setIsBiometricSupported(browserSupportsWebAuthn());
  }, []);

  useEffect(() => {
    if (!usernameDropdownEndpoint) return;
    let active = true;
    setLoadingUsers(true);
    request(usernameDropdownEndpoint, "GET")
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
  }, [usernameDropdownEndpoint, request]);

  useEffect(() => {
    if (isAuthenticated) {
      navigate(homePath, { replace: true });
    }
  }, [isAuthenticated, navigate, homePath]);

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

  const onAuthSuccess = useCallback(
    (res) => {
      login(res.user, res.token);
      toast.success(`Welcome to ${brandTitle}, ${res.user.name}!`);
      navigate(homePath, { replace: true });
    },
    [login, navigate, homePath, brandTitle]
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
      setErrorMsg("Please select an account first.");
      return;
    }
    if (!loginData.password || submitting) return;

    setSubmitting(true);
    setErrorMsg("");
    try {
      const res = await request(`${authBasePath}/login`, "POST", {
        identifier: loginData.identifier.trim(),
        password: loginData.password,
      });
      if (res?.token) onAuthSuccess(res);
    } catch (err) {
      setErrorMsg(err.message || "Invalid credentials.");
    } finally {
      setSubmitting(false);
    }
  };

  const handlePasskeyLogin = async () => {
    const identifier = loginData.identifier.trim();
    if (!identifier) {
      setErrorMsg("Enter your email or username first to sign in with a passkey.");
      return;
    }

    setPasskeyLoading(true);
    setErrorMsg("");
    try {
      const options = await request(`${authBasePath}/webauthn/login-options`, "POST", {
        identifier,
      });
      const assertion = await startAuthentication(options);
      const verification = await request(`${authBasePath}/webauthn/login-verify`, "POST", {
        identifier,
        response: assertion,
      });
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

  const handleSignupSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return;
    if (signupData.password !== signupData.confirmPassword) {
      setErrorMsg("Passwords do not match.");
      return;
    }

    setSubmitting(true);
    setErrorMsg("");
    try {
      const res = await request(`${authBasePath}/signup`, "POST", {
        name: signupData.name.trim(),
        username: signupData.username.trim(),
        email: signupData.email.trim(),
        password: signupData.password,
        confirmPassword: signupData.confirmPassword,
      });
      if (res?.token) onAuthSuccess(res);
    } catch (err) {
      setErrorMsg(err.message || "Failed to create account.");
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
      if (recoveryTab === "username") {
        const res = await request(`${authBasePath}/forgot-username`, "POST", {
          email: recoveryData.email.trim(),
        });
        setInfoMsg(res.message || "Check your email for your username.");
      } else {
        const res = await request(`${authBasePath}/forgot-password`, "POST", {
          identifier: recoveryData.identifier.trim(),
        });
        setInfoMsg(res.message || "Reset instructions sent if account exists.");
      }
    } catch (err) {
      setErrorMsg(err.message || "Recovery request failed.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleResetSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return;
    if (recoveryData.password !== recoveryData.confirmPassword) {
      setErrorMsg("Passwords do not match.");
      return;
    }

    setSubmitting(true);
    setErrorMsg("");
    try {
      const res = await request(`${authBasePath}/reset-password`, "POST", {
        token: recoveryData.token.trim(),
        password: recoveryData.password,
        confirmPassword: recoveryData.confirmPassword,
      });
      if (res?.token) {
        toast.success("Password updated!");
        onAuthSuccess(res);
      }
    } catch (err) {
      setErrorMsg(err.message || "Failed to reset password.");
    } finally {
      setSubmitting(false);
    }
  };

  const inputClass = `w-full h-11 pl-10 pr-3.5 rounded-xl border text-sm outline-none transition-all ${theme.input}`;

  return (
    <div className={`min-h-screen flex flex-col lg:flex-row ${theme.pageBg}`}>
      {/* Left Brand Panel */}
      <div className={`lg:w-5/12 p-6 sm:p-10 lg:p-12 flex flex-col justify-between ${theme.heroPanel}`}>
        <div className="flex items-center gap-3">
          <div className={`w-11 h-11 rounded-xl flex items-center justify-center shadow-sm ${theme.iconTile}`}>
            <BrandIcon size={22} strokeWidth={2.2} />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className={`text-xl font-black tracking-tight ${theme.heroTitle}`}>
                {brandTitle}
              </span>
              {brandBadge && (
                <span className={`text-[10px] font-mono font-bold uppercase tracking-widest px-2 py-0.5 rounded-full ${theme.badge}`}>
                  {brandBadge}
                </span>
              )}
            </div>
            <p className={`text-xs mt-0.5 ${theme.heroSub}`}>{tagline}</p>
          </div>
        </div>

        <div className="my-8 lg:my-0 space-y-5">
          <h1 className={`text-3xl sm:text-4xl font-black tracking-tight leading-tight ${theme.heroHeading}`}>
            {description}
          </h1>
          {features.length > 0 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
              {features.map(({ icon: Icon, label, sub }) => (
                <div key={label} className={`p-3.5 rounded-xl border ${theme.featureCard}`}>
                  <div className="flex items-center gap-2 mb-1">
                    <Icon size={15} className={theme.featureIcon} />
                    <span className={`text-xs font-bold ${theme.heroTitle}`}>{label}</span>
                  </div>
                  <p className={`text-[11px] leading-snug ${theme.heroSub}`}>{sub}</p>
                </div>
              ))}
            </div>
          )}
        </div>

        <p className={`text-[11px] font-mono uppercase tracking-widest hidden lg:block ${theme.heroSub}`}>
          Personal Workspace • Standalone Edition
        </p>
      </div>

      {/* Right Auth Form */}
      <div className="flex-1 flex items-center justify-center p-5 sm:p-10">
        <div className={`w-full max-w-md rounded-2xl border p-6 sm:p-8 shadow-sm ${theme.card}`}>
          {/* Mode Tabs */}
          {(mode === "login" || mode === "signup") && !inviteOnly && (
            <div className={`grid grid-cols-2 p-1 rounded-xl mb-6 ${theme.tabRail}`}>
              <button
                type="button"
                onClick={() => switchMode("login")}
                className={`h-9 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                  mode === "login" ? theme.tabActive : theme.tabInactive
                }`}
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => switchMode("signup")}
                className={`h-9 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                  mode === "signup" ? theme.tabActive : theme.tabInactive
                }`}
              >
                Create Account
              </button>
            </div>
          )}

          {mode === "login" && inviteOnly && (
            <div className="mb-5 flex items-center justify-between gap-2 pb-4 border-b border-stone-200/80">
              <div>
                <h2 className="text-base font-bold text-slate-900">Sign In</h2>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  Authorized household members only
                </p>
              </div>
              <span className={`text-[10px] font-mono font-bold uppercase tracking-wider px-2.5 py-1 rounded-full ${theme.inviteBadge || theme.badge}`}>
                Invite Only
              </span>
            </div>
          )}

          {errorMsg && (
            <div className="mb-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium">
              {errorMsg}
            </div>
          )}
          {infoMsg && (
            <div className="mb-4 p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-medium">
              {infoMsg}
            </div>
          )}

          {mode === "login" && (
            <form onSubmit={handleLoginSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  {usernameDropdownEndpoint ? "Select Account" : "Username or Email"}
                </label>
                <div className="relative">
                  <AtSign size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                  {usernameDropdownEndpoint && (loadingUsers || dropdownUsers.length > 0) ? (
                    <div ref={dropdownRef} className="relative">
                      <button
                        type="button"
                        disabled={loadingUsers}
                        onClick={() => setIsDropdownOpen((prev) => !prev)}
                        aria-haspopup="listbox"
                        aria-expanded={isDropdownOpen}
                        className={`${inputClass} pr-10 text-left flex items-center justify-between cursor-pointer ${
                          selectedDropdownUser ? "text-stone-900 font-semibold" : "text-stone-400"
                        }`}
                      >
                        <span className="truncate">
                          {loadingUsers
                            ? "Loading accounts..."
                            : selectedDropdownUser
                            ? `${selectedDropdownUser.name} (@${selectedDropdownUser.username})`
                            : "Select your name..."}
                        </span>
                      </button>
                      <ChevronDown
                        size={16}
                        className={`absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none transition-transform duration-150 ${
                          isDropdownOpen ? "rotate-180 text-emerald-700" : ""
                        }`}
                      />

                      {isDropdownOpen && !loadingUsers && (
                        <div
                          role="listbox"
                          className="absolute left-0 right-0 mt-1.5 max-h-60 overflow-y-auto rounded-xl bg-white border border-stone-200 shadow-[0_14px_32px_rgba(28,25,23,0.14)] p-1.5 z-50 animate-in fade-in zoom-in-95 duration-100"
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
                                  setLoginData((p) => ({ ...p, identifier: u.username }));
                                  setIsDropdownOpen(false);
                                }}
                                className={`w-full flex items-center justify-between gap-2.5 px-2.5 py-2 rounded-lg text-left transition-colors cursor-pointer ${
                                  isSelected
                                    ? "bg-emerald-700/10 text-emerald-900"
                                    : "hover:bg-stone-100 text-stone-800"
                                }`}
                              >
                                <div className="flex items-center gap-2.5 min-w-0">
                                  <span
                                    className={`w-7 h-7 rounded-full flex items-center justify-center text-[10px] font-bold shrink-0 ${
                                      isSelected
                                        ? "bg-emerald-700 text-white"
                                        : "bg-stone-200 text-stone-700"
                                    }`}
                                  >
                                    {initials}
                                  </span>
                                  <div className="min-w-0">
                                    <div className="text-xs font-bold truncate">
                                      {u.name}
                                    </div>
                                    <div className="text-[10.5px] font-mono text-stone-500 truncate">
                                      @{u.username}
                                    </div>
                                  </div>
                                </div>
                                {isSelected && (
                                  <Check size={15} className="text-emerald-700 shrink-0" />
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
                        setLoginData((p) => ({ ...p, identifier: e.target.value }))
                      }
                      className={inputClass}
                    />
                  )}
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-xs font-bold text-slate-700">Password</label>
                  <button
                    type="button"
                    onClick={() => switchMode("forgot")}
                    className={`text-[11px] font-semibold hover:underline cursor-pointer ${theme.link}`}
                  >
                    Forgot login?
                  </button>
                </div>
                <div className="relative">
                  <Lock size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type={showPassword ? "text" : "password"}
                    required
                    autoComplete="current-password"
                    placeholder="••••••••"
                    value={loginData.password}
                    onChange={(e) =>
                      setLoginData((p) => ({ ...p, password: e.target.value }))
                    }
                    className={`${inputClass} pr-10`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((p) => !p)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                    aria-label={showPassword ? "Hide password" : "Show password"}
                  >
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className={`w-full h-11 rounded-xl font-bold text-sm flex items-center justify-center gap-2 transition-all cursor-pointer disabled:opacity-60 ${theme.primaryBtn}`}
              >
                {submitting ? (
                  <Loader2 size={17} className="animate-spin" />
                ) : (
                  <>
                    <span>Sign In</span>
                    <ArrowRight size={16} />
                  </>
                )}
              </button>

              {isBiometricSupported && (
                <button
                  type="button"
                  onClick={handlePasskeyLogin}
                  disabled={passkeyLoading}
                  className="w-full h-11 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-800 font-bold text-xs flex items-center justify-center gap-2 transition-all cursor-pointer disabled:opacity-60"
                >
                  {passkeyLoading ? (
                    <Loader2 size={16} className="animate-spin" />
                  ) : (
                    <>
                      <Fingerprint size={17} />
                      <span>Sign In with Passkey</span>
                    </>
                  )}
                </button>
              )}
            </form>
          )}

          {mode === "signup" && (
            <form onSubmit={handleSignupSubmit} className="space-y-3.5">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Full Name</label>
                <div className="relative">
                  <User size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    required
                    placeholder="Your name"
                    value={signupData.name}
                    onChange={(e) => setSignupData((p) => ({ ...p, name: e.target.value }))}
                    className={inputClass}
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Username</label>
                <div className="relative">
                  <AtSign size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    required
                    placeholder="handle"
                    value={signupData.username}
                    onChange={(e) => setSignupData((p) => ({ ...p, username: e.target.value }))}
                    className={inputClass}
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Email</label>
                <div className="relative">
                  <Mail size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="email"
                    required
                    placeholder="you@example.com"
                    value={signupData.email}
                    onChange={(e) => setSignupData((p) => ({ ...p, email: e.target.value }))}
                    className={inputClass}
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Password</label>
                <div className="relative">
                  <Lock size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type={showPassword ? "text" : "password"}
                    required
                    minLength={6}
                    placeholder="Min. 6 characters"
                    value={signupData.password}
                    onChange={(e) => setSignupData((p) => ({ ...p, password: e.target.value }))}
                    className={`${inputClass} pr-10`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((p) => !p)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                  >
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Confirm Password</label>
                <div className="relative">
                  <Lock size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type={showConfirmPassword ? "text" : "password"}
                    required
                    minLength={6}
                    placeholder="Repeat password"
                    value={signupData.confirmPassword}
                    onChange={(e) =>
                      setSignupData((p) => ({ ...p, confirmPassword: e.target.value }))
                    }
                    className={`${inputClass} pr-10`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword((p) => !p)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                  >
                    {showConfirmPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className={`w-full h-11 rounded-xl font-bold text-sm flex items-center justify-center gap-2 transition-all cursor-pointer disabled:opacity-60 ${theme.primaryBtn}`}
              >
                {submitting ? <Loader2 size={17} className="animate-spin" /> : "Create Account"}
              </button>
            </form>
          )}

          {mode === "forgot" && (
            <div className="space-y-4">
              <button
                type="button"
                onClick={() => switchMode("login")}
                className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 hover:text-slate-900 cursor-pointer"
              >
                <ArrowLeft size={14} />
                <span>Back to Sign In</span>
              </button>

              <div className={`grid grid-cols-2 p-1 rounded-xl ${theme.tabRail}`}>
                <button
                  type="button"
                  onClick={() => setRecoveryTab("password")}
                  className={`h-8 rounded-lg text-xs font-bold cursor-pointer ${
                    recoveryTab === "password" ? theme.tabActive : theme.tabInactive
                  }`}
                >
                  Reset Password
                </button>
                <button
                  type="button"
                  onClick={() => setRecoveryTab("username")}
                  className={`h-8 rounded-lg text-xs font-bold cursor-pointer ${
                    recoveryTab === "username" ? theme.tabActive : theme.tabInactive
                  }`}
                >
                  Find Username
                </button>
              </div>

              <form onSubmit={handleForgotSubmit} className="space-y-4">
                {recoveryTab === "password" ? (
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">
                      Username or Email
                    </label>
                    <div className="relative">
                      <AtSign size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                      <input
                        type="text"
                        required
                        placeholder="you@example.com or handle"
                        value={recoveryData.identifier}
                        onChange={(e) =>
                          setRecoveryData((p) => ({ ...p, identifier: e.target.value }))
                        }
                        className={inputClass}
                      />
                    </div>
                  </div>
                ) : (
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">
                      Account Email
                    </label>
                    <div className="relative">
                      <Mail size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                      <input
                        type="email"
                        required
                        placeholder="you@example.com"
                        value={recoveryData.email}
                        onChange={(e) =>
                          setRecoveryData((p) => ({ ...p, email: e.target.value }))
                        }
                        className={inputClass}
                      />
                    </div>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  className={`w-full h-11 rounded-xl font-bold text-sm flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60 ${theme.primaryBtn}`}
                >
                  {submitting ? <Loader2 size={17} className="animate-spin" /> : "Send Recovery Info"}
                </button>
              </form>

              <button
                type="button"
                onClick={() => switchMode("reset")}
                className={`w-full text-center text-xs font-semibold hover:underline cursor-pointer ${theme.link}`}
              >
                Already have a reset code?
              </button>
            </div>
          )}

          {mode === "reset" && (
            <form onSubmit={handleResetSubmit} className="space-y-4">
              <button
                type="button"
                onClick={() => switchMode("login")}
                className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 hover:text-slate-900 cursor-pointer"
              >
                <ArrowLeft size={14} />
                <span>Back to Sign In</span>
              </button>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Reset Code</label>
                <div className="relative">
                  <KeyRound size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    required
                    placeholder="Paste reset token"
                    value={recoveryData.token}
                    onChange={(e) =>
                      setRecoveryData((p) => ({ ...p, token: e.target.value }))
                    }
                    className={inputClass}
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">New Password</label>
                <div className="relative">
                  <Lock size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="password"
                    required
                    minLength={6}
                    placeholder="Min. 6 characters"
                    value={recoveryData.password}
                    onChange={(e) =>
                      setRecoveryData((p) => ({ ...p, password: e.target.value }))
                    }
                    className={inputClass}
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Confirm New Password</label>
                <div className="relative">
                  <Lock size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="password"
                    required
                    minLength={6}
                    placeholder="Repeat new password"
                    value={recoveryData.confirmPassword}
                    onChange={(e) =>
                      setRecoveryData((p) => ({ ...p, confirmPassword: e.target.value }))
                    }
                    className={inputClass}
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className={`w-full h-11 rounded-xl font-bold text-sm flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60 ${theme.primaryBtn}`}
              >
                {submitting ? <Loader2 size={17} className="animate-spin" /> : "Reset Password"}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};

export default StandaloneAppAuth;
