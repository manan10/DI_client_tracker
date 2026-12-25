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
} from "lucide-react";
import { startAuthentication } from "@simplewebauthn/browser";

const AuthForm = ({
  users = [],
  loadingUsers = false,
  isBiometricSupported = false,
  onSubmit,
  onBiometricSuccess,
  request,
  isDark = false,
  titleFont = "'Sora', -apple-system, BlinkMacSystemFont, sans-serif",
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
      lg:rounded-none lg:border-0 lg:p-9 ${
        isDark
          ? "border-slate-700/80 bg-[#212733] text-slate-100 shadow-[0_-12px_36px_rgba(0,0,0,0.45)] lg:shadow-none"
          : "border-slate-200 bg-white text-slate-900 shadow-[0_-12px_36px_rgba(15,23,42,0.08)] lg:shadow-none"
      }`}
    >
      {/* Mobile Top Handle */}
      <div
        className={`lg:hidden w-10 h-1 rounded-full mx-auto mb-4 ${
          isDark ? "bg-slate-600" : "bg-slate-300"
        }`}
      />

      {/* --- FORM HEADER --- */}
      <div className="mb-5 lg:mb-6 text-left">
        <h3
          style={{ fontFamily: titleFont }}
          className={`text-2xl font-bold tracking-tight ${
            isDark ? "text-white" : "text-slate-900"
          }`}
        >
          Sign in
        </h3>
        <p
          className={`font-sans text-xs sm:text-sm mt-1 ${
            isDark ? "text-slate-400" : "text-slate-500"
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
                isDark ? "text-slate-300" : "text-slate-700"
              }`}
            >
              Profile
            </label>
            {selectedUser && (
              <span
                className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded border ${
                  isDark
                    ? "text-sky-300 bg-sky-500/15 border-sky-400/30"
                    : "text-sky-700 bg-sky-50 border-sky-200"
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
                  ? "bg-[#14171D] border-sky-400 ring-3 ring-sky-400/15"
                  : "bg-[#14171D] border-slate-700 hover:border-sky-400/50"
                : isOpen
                ? "bg-white border-sky-600 ring-3 ring-sky-600/15 shadow-xs"
                : "bg-slate-50/70 border-slate-200 hover:border-sky-500/60 hover:bg-white"
            }`}
          >
            <div className="flex items-center gap-3 min-w-0">
              <div
                className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 border transition-colors ${
                  selectedUser
                    ? isDark
                      ? "bg-sky-500 text-slate-950 border-sky-400"
                      : "bg-sky-600 text-white border-sky-600"
                    : isDark
                    ? "bg-[#29303E] text-slate-400 border-slate-700"
                    : "bg-slate-100 text-slate-600 border-slate-200"
                }`}
              >
                <User size={17} strokeWidth={2.2} />
              </div>

              <div className="flex flex-col text-left truncate">
                {loadingUsers ? (
                  <span className="text-xs sm:text-sm text-slate-400 animate-pulse">
                    Loading profiles...
                  </span>
                ) : selectedUser ? (
                  <>
                    <span
                      className={`font-sans font-semibold text-sm leading-tight truncate ${
                        isDark ? "text-white" : "text-slate-900"
                      }`}
                    >
                      {selectedUser.name}
                    </span>
                    <span
                      className={`text-[11px] font-mono ${
                        isDark ? "text-sky-400" : "text-sky-600"
                      }`}
                    >
                      @{selectedUser.username}
                    </span>
                  </>
                ) : (
                  <span
                    className={`text-xs sm:text-sm font-medium ${
                      isDark ? "text-slate-400" : "text-slate-500"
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
                    ? "rotate-180 text-sky-400"
                    : "rotate-180 text-sky-600"
                  : "text-slate-400"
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
                    ? "border-slate-700 bg-[#14171D] shadow-[0_-16px_40px_rgba(0,0,0,0.45)] lg:shadow-[0_18px_40px_rgba(0,0,0,0.5)]"
                    : "border-slate-200 bg-white shadow-[0_-16px_40px_rgba(15,23,42,0.12)] lg:shadow-[0_18px_40px_rgba(15,23,42,0.14)]"
                }`}
              >
                {users.map((u) => {
                  const isSelected = selectedUser?._id === u._id;

                  return (
                    <button
                      key={u._id}
                      type="button"
                      onClick={() => handleSelect(u)}
                      className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg transition-all mb-1 last:mb-0 cursor-pointer text-left ${
                        isSelected
                          ? isDark
                            ? "bg-sky-500/15 text-sky-200 border border-sky-400/35"
                            : "bg-sky-50 text-sky-950 border border-sky-200"
                          : isDark
                          ? "hover:bg-[#29303E] text-slate-200 border border-transparent"
                          : "hover:bg-slate-50 text-slate-800 border border-transparent"
                      }`}
                    >
                      <div className="flex flex-col text-left truncate min-w-0 pr-2.5">
                        <span
                          className={`font-sans text-sm font-semibold leading-snug truncate ${
                            isDark ? "text-slate-100" : "text-slate-900"
                          }`}
                        >
                          {u.name}
                        </span>
                        <span
                          className={`text-[11px] font-mono mt-0.5 ${
                            isDark ? "text-slate-400" : "text-slate-500"
                          }`}
                        >
                          @{u.username}
                        </span>
                      </div>

                      {isSelected && (
                        <Check
                          size={16}
                          className={`ml-2 shrink-0 ${
                            isDark ? "text-sky-400" : "text-sky-600"
                          }`}
                          strokeWidth={2.5}
                        />
                      )}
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
              isDark ? "text-slate-300" : "text-slate-700"
            }`}
          >
            Password
          </label>

          <div className="relative flex items-center">
            <div
              className={`absolute left-3.5 pointer-events-none ${
                isDark ? "text-slate-500" : "text-slate-400"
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
                  ? "border-slate-700 bg-[#14171D] text-white placeholder:text-slate-500 focus:border-sky-400 focus:ring-3 focus:ring-sky-400/15"
                  : "border-slate-200 bg-slate-50/70 text-slate-900 placeholder:text-slate-400 focus:bg-white focus:border-sky-600 focus:ring-3 focus:ring-sky-600/15"
              }`}
            />

            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className={`absolute right-3 p-1.5 outline-none cursor-pointer rounded-lg ${
                isDark
                  ? "text-slate-400 hover:text-slate-200"
                  : "text-slate-400 hover:text-slate-700"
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
          className={`w-full h-11 lg:h-12 rounded-xl flex items-center justify-center gap-2 font-semibold text-xs lg:text-sm tracking-wide shadow-xs transition-all duration-200 active:scale-[0.99] disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer mt-2 ${
            isDark
              ? "bg-sky-500 hover:bg-sky-400 text-slate-950"
              : "bg-slate-900 hover:bg-slate-800 text-white"
          }`}
        >
          {isSubmitting ? (
            <Loader2 size={18} className="animate-spin" />
          ) : (
            <>
              <span>Sign In</span>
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
                  isDark ? "border-slate-700" : "border-slate-200"
                }`}
              />
              <span className="flex-shrink mx-3 text-[11px] font-medium text-slate-400 uppercase tracking-wider">
                or
              </span>
              <div
                className={`flex-grow border-t ${
                  isDark ? "border-slate-700" : "border-slate-200"
                }`}
              />
            </div>

            <button
              type="button"
              onClick={handleBiometricAuth}
              disabled={isBiometricLoading || isSubmitting}
              className={`w-full h-11 rounded-xl flex items-center justify-center gap-2 text-xs lg:text-sm font-semibold border transition-all duration-200 active:scale-[0.99] disabled:opacity-40 cursor-pointer ${
                isDark
                  ? "border-slate-700 bg-[#14171D] text-slate-200 hover:border-sky-400 hover:bg-[#29303E]"
                  : "border-slate-200 bg-slate-50 text-slate-800 hover:border-sky-600 hover:bg-sky-50/50"
              }`}
            >
              {isBiometricLoading ? (
                <Loader2
                  size={17}
                  className={`animate-spin ${
                    isDark ? "text-sky-400" : "text-sky-600"
                  }`}
                />
              ) : (
                <>
                  <Fingerprint
                    size={18}
                    strokeWidth={2.2}
                    className={isDark ? "text-sky-400" : "text-sky-600"}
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