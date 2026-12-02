// src/components/Auth/AuthForm.jsx
import React, { useState, useRef, useEffect } from "react";
import {
  Lock,
  Loader2,
  ChevronDown,
  Eye,
  EyeOff,
  User,
  Check,
  Fingerprint,
  ArrowRight,
  Users,
  ReceiptIndianRupee,
  Clapperboard,
  UtensilsCrossed,
} from "lucide-react";
import { startAuthentication } from "@simplewebauthn/browser";

const getAppBadgeConfig = (appKey, isDark) => {
  switch (appKey) {
    case "CLIENT_TRACKER":
      return {
        icon: Users,
        label: "Dalal Investments Co-Pilot",
        style: isDark
          ? "bg-sky-500/15 text-sky-300 border-sky-500/30"
          : "bg-sky-50 text-sky-800 border-sky-200",
      };
    case "EXPENSE_TRACKER":
      return {
        icon: ReceiptIndianRupee,
        label: "Kha₹cha Paani",
        style: isDark
          ? "bg-emerald-500/15 text-emerald-300 border-emerald-500/30"
          : "bg-emerald-50 text-emerald-800 border-emerald-200",
      };
    case "SHOW_RATER":
      return {
        icon: Clapperboard,
        label: "plot twist",
        style: isDark
          ? "bg-pink-500/15 text-pink-300 border-pink-500/30"
          : "bg-pink-50 text-pink-800 border-pink-200",
      };
    case "SOUS_CHEF":
      return {
        icon: UtensilsCrossed,
        label: "Sous Chef",
        style: isDark
          ? "bg-amber-500/15 text-amber-300 border-amber-500/30"
          : "bg-amber-50 text-amber-800 border-amber-200",
      };
    default:
      return null;
  }
};

const AuthForm = ({
  users = [],
  loadingUsers = false,
  isBiometricSupported = false,
  onSubmit,
  onBiometricSuccess,
  request,
  isDark = false,
  titleFont = "'DM Serif Display', Georgia, serif",
}) => {
  const [formData, setFormData] = useState({ username: "", password: "" });
  const [selectedUser, setSelectedUser] = useState(null);
  const [isOpen, setIsOpen] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isBiometricLoading, setIsBiometricLoading] = useState(false);
  const dropdownRef = useRef(null);

  // Close dropdown on outside click or escape key
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };
    const handleKeyDown = (e) => {
      if (e.key === "Escape" && isOpen) setIsOpen(false);
    };

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("touchstart", handleClickOutside);
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("touchstart", handleClickOutside);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen]);

  const handleSelect = (user) => {
    setSelectedUser(user);
    setFormData((prev) => ({ ...prev, username: user.username }));
    setIsOpen(false);
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    if (!formData.username || isSubmitting) return;

    setIsSubmitting(true);
    try {
      await onSubmit(formData);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleBiometricAuth = async () => {
    if (!selectedUser || isBiometricLoading || !request) return;
    setIsBiometricLoading(true);
    try {
      const options = await request("/auth/webauthn/login-options", "POST", {
        username: selectedUser.username,
      });
      const authResp = await startAuthentication(options);
      const verificationRes = await request(
        "/auth/webauthn/login-verify",
        "POST",
        {
          username: selectedUser.username,
          response: authResp,
        }
      );

      if (verificationRes && verificationRes.token) {
        onBiometricSuccess(verificationRes);
      }
    } catch (err) {
      console.error("Biometric login failed:", err);
    } finally {
      setIsBiometricLoading(false);
    }
  };

  return (
    <div
      className={`relative w-full font-sans transition-all duration-300
      rounded-t-3xl rounded-b-none border-t border-x border-b-0 px-6 pt-4 pb-7
      lg:rounded-2xl lg:border lg:p-8 ${
        isDark
          ? "border-white/10 bg-[#20242C] text-slate-100 shadow-[0_-12px_36px_rgba(0,0,0,0.4)] lg:shadow-[0_20px_50px_rgba(0,0,0,0.45)]"
          : "border-stone-300/90 bg-[#FAF9F6] text-slate-900 shadow-[0_-12px_36px_rgba(28,25,23,0.08)] lg:shadow-[0_20px_50px_-12px_rgba(28,25,23,0.1)]"
      }`}
    >
      {/* Subtle Top Accent Rail */}
      <div
        className={`hidden lg:block absolute top-0 inset-x-8 h-[2px] bg-gradient-to-r from-transparent to-transparent ${
          isDark ? "via-emerald-400/70" : "via-emerald-700/70"
        }`}
      />

      {/* Mobile Top Handle */}
      <div
        className={`lg:hidden w-10 h-1 rounded-full mx-auto mb-4 ${
          isDark ? "bg-slate-700" : "bg-stone-300"
        }`}
      />

      {/* --- FORM HEADER --- */}
      <div className="mb-5 lg:mb-6 text-left">
        <span
          className={`text-[10px] font-mono font-bold uppercase tracking-[0.22em] block mb-1 ${
            isDark ? "text-emerald-400" : "text-emerald-800"
          }`}
        >
          Sign In
        </span>
        <h3
          style={{ fontFamily: titleFont }}
          className={`text-2xl sm:text-3xl font-normal tracking-tight ${
            isDark ? "text-white" : "text-slate-900"
          }`}
        >
          Welcome Back
        </h3>
        <p
          className={`font-sans text-xs sm:text-sm mt-1 ${
            isDark ? "text-slate-400" : "text-stone-500"
          }`}
        >
          Select your profile and enter your password to continue.
        </p>
      </div>

      {/* --- FORM BODY --- */}
      <form onSubmit={handleFormSubmit} className="space-y-4">
        {/* 1. PROFILE SELECTOR */}
        <div className="relative" ref={dropdownRef}>
          <div className="flex items-center justify-between mb-1.5 px-0.5">
            <label
              className={`text-xs font-semibold ${
                isDark ? "text-slate-300" : "text-stone-700"
              }`}
            >
              Profile
            </label>
            {selectedUser && (
              <span
                className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded border ${
                  isDark
                    ? "text-emerald-300 bg-emerald-400/15 border-emerald-400/30"
                    : "text-emerald-800 bg-emerald-700/10 border-emerald-700/20"
                }`}
              >
                Selected
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={() => !loadingUsers && setIsOpen(!isOpen)}
            className={`w-full h-13 flex items-center justify-between px-3.5 rounded-xl border transition-all outline-none cursor-pointer ${
              isDark
                ? isOpen
                  ? "bg-[#161920] border-emerald-400 ring-3 ring-emerald-400/15"
                  : "bg-[#161920] border-white/10 hover:border-emerald-400/50"
                : isOpen
                ? "bg-white border-emerald-700 ring-3 ring-emerald-700/15 shadow-xs"
                : "bg-white border-stone-300 hover:border-emerald-700/60"
            }`}
          >
            <div className="flex items-center gap-3 min-w-0">
              <div
                className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 border transition-colors ${
                  selectedUser
                    ? isDark
                      ? "bg-emerald-500 text-slate-950 border-emerald-400"
                      : "bg-emerald-800 text-white border-emerald-700"
                    : isDark
                    ? "bg-[#20242C] text-slate-400 border-white/10"
                    : "bg-[#F5F2EB] text-stone-600 border-stone-200"
                }`}
              >
                <User size={17} strokeWidth={2.2} />
              </div>

              <div className="flex flex-col text-left truncate">
                {loadingUsers ? (
                  <span className="text-xs sm:text-sm text-stone-400 animate-pulse">
                    Loading profiles...
                  </span>
                ) : selectedUser ? (
                  <>
                    <span
                      style={{ fontFamily: titleFont }}
                      className={`font-normal text-base lg:text-lg leading-tight truncate ${
                        isDark ? "text-white" : "text-slate-900"
                      }`}
                    >
                      {selectedUser.name}
                    </span>
                    <span
                      className={`text-[11px] font-mono ${
                        isDark ? "text-emerald-400" : "text-emerald-800"
                      }`}
                    >
                      @{selectedUser.username}
                    </span>
                  </>
                ) : (
                  <span
                    className={`text-xs sm:text-sm font-medium ${
                      isDark ? "text-slate-400" : "text-stone-500"
                    }`}
                  >
                    Choose your name
                  </span>
                )}
              </div>
            </div>

            <ChevronDown
              size={18}
              strokeWidth={2.2}
              className={`transition-transform duration-200 shrink-0 ml-2 ${
                isOpen
                  ? isDark
                    ? "rotate-180 text-emerald-400"
                    : "rotate-180 text-emerald-700"
                  : "text-stone-400"
              }`}
            />
          </button>

          {/* ELEVATED DROPDOWN MENU: Opens upwards on mobile, downwards on desktop */}
          {isOpen && (
            <>
              <div
                className="fixed inset-0 z-40"
                onClick={() => setIsOpen(false)}
              />

              <div
                className={`absolute left-0 right-0 bottom-[calc(100%+6px)] lg:bottom-auto lg:top-[calc(100%+6px)] z-50 rounded-xl border p-1.5 max-h-[40dvh] lg:max-h-60 overflow-y-auto overscroll-contain animate-in fade-in zoom-in-95 duration-150 ${
                  isDark
                    ? "border-white/15 bg-[#161920] shadow-[0_-16px_40px_rgba(0,0,0,0.45)] lg:shadow-[0_18px_40px_rgba(0,0,0,0.5)]"
                    : "border-stone-300 bg-white shadow-[0_-16px_40px_rgba(0,0,0,0.12)] lg:shadow-[0_18px_40px_rgba(0,0,0,0.16)]"
                }`}
              >
                {users.map((u) => {
                  const isSelected = selectedUser?._id === u._id;
                  const userApps = u.allowedApps || [];

                  return (
                    <button
                      key={u._id}
                      type="button"
                      onClick={() => handleSelect(u)}
                      className={`w-full flex items-center justify-between p-2.5 rounded-lg transition-all mb-1 last:mb-0 cursor-pointer text-left ${
                        isSelected
                          ? isDark
                            ? "bg-emerald-500/15 text-emerald-200 font-semibold border border-emerald-400/35"
                            : "bg-[#F3F5EE] text-emerald-950 font-semibold border border-emerald-700/25"
                          : isDark
                          ? "hover:bg-white/5 text-slate-200 border border-transparent"
                          : "hover:bg-[#F5F2EB]/70 text-slate-800 border border-transparent"
                      }`}
                    >
                      <div className="flex flex-col text-left truncate min-w-0 pr-2.5">
                        <span
                          style={{ fontFamily: titleFont }}
                          className={`text-base font-normal truncate ${
                            isDark ? "text-white" : "text-slate-900"
                          }`}
                        >
                          {u.name}
                        </span>
                        <span
                          className={`text-[11px] font-mono ${
                            isDark ? "text-slate-400" : "text-stone-400"
                          }`}
                        >
                          @{u.username}
                        </span>
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0">
                        <div className="flex items-center gap-1">
                          {userApps.map((appKey) => {
                            const config = getAppBadgeConfig(appKey, isDark);
                            if (!config) return null;
                            const IconComp = config.icon;
                            return (
                              <span
                                key={appKey}
                                title={config.label}
                                aria-label={config.label}
                                className={`w-6 h-6 rounded-md border flex items-center justify-center shrink-0 ${config.style}`}
                              >
                                <IconComp size={13} strokeWidth={2.2} />
                              </span>
                            );
                          })}
                        </div>

                        {isSelected && (
                          <Check
                            size={16}
                            className={`ml-1 shrink-0 ${
                              isDark ? "text-emerald-400" : "text-emerald-700"
                            }`}
                            strokeWidth={2.6}
                          />
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            </>
          )}
        </div>

        {/* 2. PASSWORD FIELD */}
        <div>
          <label
            className={`block text-xs font-semibold mb-1.5 px-0.5 ${
              isDark ? "text-slate-300" : "text-stone-700"
            }`}
          >
            Password
          </label>

          <div className="relative flex items-center">
            <div
              className={`absolute left-3.5 pointer-events-none ${
                isDark ? "text-slate-500" : "text-stone-400"
              }`}
            >
              <Lock size={17} strokeWidth={2.1} />
            </div>

            <input
              type={showPassword ? "text" : "password"}
              required
              placeholder="Enter your password"
              value={formData.password}
              onChange={(e) =>
                setFormData((prev) => ({ ...prev, password: e.target.value }))
              }
              className={`w-full h-12 text-sm font-medium border rounded-xl pl-10 pr-11 outline-none transition-all ${
                isDark
                  ? "border-white/10 bg-[#161920] text-white placeholder:text-slate-500 focus:border-emerald-400 focus:ring-3 focus:ring-emerald-400/15"
                  : "border-stone-300 bg-white text-slate-900 placeholder:text-stone-400 focus:border-emerald-700 focus:ring-3 focus:ring-emerald-700/15"
              }`}
            />

            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className={`absolute right-3 p-1.5 outline-none cursor-pointer rounded-lg ${
                isDark
                  ? "text-slate-400 hover:text-slate-200"
                  : "text-stone-400 hover:text-stone-700"
              }`}
              aria-label={showPassword ? "Hide password" : "Show password"}
            >
              {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
            </button>
          </div>
        </div>

        {/* 3. SUBMIT BUTTON */}
        <button
          type="submit"
          disabled={isSubmitting || !formData.username || !formData.password}
          className={`w-full h-11 lg:h-12 rounded-xl flex items-center justify-center gap-2 font-semibold text-xs lg:text-sm uppercase tracking-wider shadow-xs transition-all duration-200 active:scale-[0.99] disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer mt-2 ${
            isDark
              ? "bg-emerald-400 hover:bg-emerald-300 text-slate-950"
              : "bg-emerald-800 hover:bg-emerald-900 text-white"
          }`}
        >
          {isSubmitting ? (
            <Loader2 size={18} className="animate-spin" />
          ) : (
            <>
              <span>Log In</span>
              <ArrowRight size={16} strokeWidth={2.4} />
            </>
          )}
        </button>

        {/* 4. BIOMETRICS FAST-PASS */}
        {isBiometricSupported && selectedUser?.credentials?.length > 0 && (
          <div className="pt-1">
            <div className="relative flex py-1.5 items-center">
              <div
                className={`flex-grow border-t ${
                  isDark ? "border-white/10" : "border-stone-200"
                }`}
              />
              <span className="flex-shrink mx-3 text-[11px] font-medium text-stone-400 uppercase tracking-wider">
                or
              </span>
              <div
                className={`flex-grow border-t ${
                  isDark ? "border-white/10" : "border-stone-200"
                }`}
              />
            </div>

            <button
              type="button"
              onClick={handleBiometricAuth}
              disabled={isBiometricLoading || isSubmitting}
              className={`w-full h-11 rounded-xl flex items-center justify-center gap-2 text-xs lg:text-sm font-semibold border transition-all duration-200 active:scale-[0.99] disabled:opacity-40 cursor-pointer ${
                isDark
                  ? "border-white/15 bg-[#161920] text-slate-200 hover:border-emerald-400 hover:bg-white/5"
                  : "border-stone-300 bg-white text-stone-800 hover:border-emerald-700 hover:bg-[#F3F5EE]"
              }`}
            >
              {isBiometricLoading ? (
                <Loader2
                  size={17}
                  className={`animate-spin ${
                    isDark ? "text-emerald-400" : "text-emerald-700"
                  }`}
                />
              ) : (
                <>
                  <Fingerprint
                    size={18}
                    strokeWidth={2.2}
                    className={
                      isDark ? "text-emerald-400" : "text-emerald-700"
                    }
                  />
                  <span>Use Face ID / Passkey</span>
                </>
              )}
            </button>
          </div>
        )}
      </form>
    </div>
  );
};

export default AuthForm;