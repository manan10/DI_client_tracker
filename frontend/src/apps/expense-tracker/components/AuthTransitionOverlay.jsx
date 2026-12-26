import React from "react";
import { Loader2 } from "lucide-react";

const AuthTransitionOverlay = ({
  isVisible,
  mode = "login",
  userName = "",
}) => {
  if (!isVisible) return null;

  const firstName = userName ? userName.trim().split(/\s+/)[0] : "";
  const isLogin = mode === "login";

  const title = isLogin
    ? firstName
      ? `Welcome back, ${firstName}`
      : "Signing you in..."
    : "Signing out...";

  const subtitle = isLogin
    ? "Opening your household ledger"
    : "Securing your household ledger";

  return (
    <div
      role="status"
      aria-live="polite"
      style={{ fontFamily: "'Nunito Sans', sans-serif" }}
      className="fixed inset-0 z-[100] bg-[#F5F4F0] text-[#1C1917] flex flex-col items-center justify-center px-6 select-none kp-fade-in"
    >
      <div className="w-full max-w-xs flex flex-col items-center text-center">
        {/* Brand Emblem */}
        <div className="relative mb-5">
          <div className="w-16 h-16 rounded-2xl bg-[#FAF9F6] border border-[#E2E0D8] shadow-sm flex items-center justify-center p-1.5">
            <img
              src="/kharcha-icon-192.png"
              alt="Kharcha Paani"
              className="w-full h-full rounded-xl object-cover"
            />
          </div>
          <span className="absolute -bottom-1.5 -right-1.5 w-6 h-6 rounded-full bg-[#FAF9F6] border border-[#E2E0D8] shadow-xs flex items-center justify-center">
            <Loader2 size={13} className="animate-spin text-[#15803D]" />
          </span>
        </div>

        {/* Status Copy */}
        <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#15803D] mb-1.5">
          Kharcha Paani
        </p>
        <h2 className="text-xl font-extrabold tracking-tight text-[#1C1917]">
          {title}
        </h2>
        <p className="text-xs font-medium text-[#57534E] mt-1">
          {subtitle}
        </p>

        {/* Subtle Progress Track */}
        <div className="w-40 h-1 rounded-full bg-[#E2E0D8] overflow-hidden mt-6">
          <div className="h-full bg-[#15803D] rounded-full kp-progress-bar" />
        </div>
      </div>
    </div>
  );
};

export default AuthTransitionOverlay;
