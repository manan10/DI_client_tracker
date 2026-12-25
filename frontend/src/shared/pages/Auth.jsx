// src/pages/Auth.jsx
import React, { useState, useEffect, useCallback } from "react";
import { ShieldCheck } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import { standaloneHomePath } from "../config/appTarget";
import { useApi } from "../hooks/useApi";
import Logo from "../../assets/logo_nobrand.png";
import { browserSupportsWebAuthn } from "@simplewebauthn/browser";
import AuthForm from "../components/Auth/AuthForm";

const FINANCE_BACKDROP_URL =
  "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=2000&q=80";

const Auth = () => {
  const [users, setUsers] = useState([]);
  const [loadingUsers, setLoadingUsers] = useState(true);
  const [isBiometricSupported] = useState(() => browserSupportsWebAuthn());

  // Load Sora & IBM Plex Mono fonts (aligned with Dalal Investments Co-Pilot)
  useEffect(() => {
    const id = "dalal-copilot-sora-fonts";
    if (!document.getElementById(id)) {
      const link = document.createElement("link");
      link.id = id;
      link.rel = "stylesheet";
      link.href =
        "https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@500;600;700&family=Sora:wght@400;500;600;700;800&display=swap";
      document.head.appendChild(link);
    }
  }, []);

  const { login, isAuthenticated, loading, user } = useAuth();
  const { request } = useApi();
  const navigate = useNavigate();

  useEffect(() => {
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
    navigate(standaloneHomePath || "/dashboard");
  }, [navigate]);

  useEffect(() => {
    if (!loading && isAuthenticated) {
      handleNavigation(user?.allowedApps || []);
    }
  }, [loading, isAuthenticated, user, handleNavigation]);

  const handlePasswordLogin = async (formData) => {
    try {
      const data = await request("/auth/login", "POST", {
        username: formData.username,
        password: formData.password,
      });

      if (data && data.token) {
        login(data.user, data.token);
        handleNavigation(data.user?.allowedApps || []);
      }
    } catch (err) {
      console.error("Password login failed:", err);
    }
  };

  const handleBiometricSuccess = (verificationRes) => {
    if (verificationRes && verificationRes.token) {
      login(verificationRes.user, verificationRes.token);
      handleNavigation(verificationRes.user?.allowedApps || []);
    }
  };

  const soraFont = "'Sora', -apple-system, BlinkMacSystemFont, sans-serif";
  const monoFont = "'IBM Plex Mono', monospace";

  return (
    <div
      style={{ fontFamily: soraFont }}
      className="h-[100dvh] w-full relative overflow-hidden bg-white text-slate-900 selection:bg-sky-600 selection:text-white"
    >
      {/* DESKTOP (lg+): Full-Bleed Institutional Split Screen */}
      <div className="hidden lg:grid lg:grid-cols-12 h-full w-full">
        {/* LEFT PANEL (7 cols): Financial Architecture Backdrop & Native Co-Pilot Lockup */}
        <div className="col-span-7 relative bg-[#0F172A] text-white flex flex-col justify-between p-12 xl:p-16 overflow-hidden">
          <img
            src={FINANCE_BACKDROP_URL}
            alt=""
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 w-full h-full object-cover object-center opacity-35 grayscale-[25%]"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-br from-[#0F172A]/85 via-[#0F172A]/60 to-[#0F172A]/90"
          />

          <div className="relative z-10" />

          {/* Center Hero: Exact Dalal Investments Co-Pilot Brand Lockup */}
          <div className="relative z-10 max-w-2xl">
            <img
              src={Logo}
              alt="Dalal Investments Co-Pilot"
              className="h-32 xl:h-36 w-auto object-contain mb-7"
            />

            <div className="flex flex-wrap items-center gap-4 leading-none mb-4">
              <h1 className="font-serif font-bold text-5xl xl:text-6xl text-white tracking-tight">
                Dalal Investments
              </h1>
              <span className="relative inline-flex items-center px-4 py-2 rounded-r-lg rounded-tl-lg bg-gradient-to-r from-sky-600 to-sky-500 text-white font-bold text-base xl:text-lg tracking-wide shadow-md">
                Co-Pilot
                <span className="absolute -bottom-1.5 left-0 w-0 h-0 border-t-[6px] border-t-sky-800 border-r-[6px] border-r-transparent" />
              </span>
            </div>

            <p className="text-base xl:text-lg leading-relaxed text-slate-300 max-w-lg mt-4">
              Internal portal for mutual fund client folios, transaction
              servicing, risk profiling, and practice records.
            </p>
          </div>

          {/* Bottom Regulatory Strip */}
          <div className="relative z-10 pt-5 border-t border-white/15 flex items-center justify-between text-[11px] text-slate-400">
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck size={14} className="text-sky-400" />
              <span>AMFI Registered Mutual Fund Distributor</span>
            </span>
            <span
              style={{ fontFamily: monoFont }}
              className="font-semibold text-slate-300"
            >
              ARN-6217
            </span>
          </div>
        </div>

        {/* RIGHT PANEL (5 cols): Clean Solid Light Sign-In Column */}
        <div className="col-span-5 flex flex-col justify-center items-center px-10 xl:px-14 bg-white border-l border-slate-200">
          <div className="w-full max-w-sm">
            <AuthForm
              users={users}
              loadingUsers={loadingUsers}
              isBiometricSupported={isBiometricSupported}
              onSubmit={handlePasswordLogin}
              onBiometricSuccess={handleBiometricSuccess}
              request={request}
              isDark={false}
              titleFont={soraFont}
            />
          </div>
        </div>
      </div>

      {/* MOBILE / TABLET (< lg): Architectural Backdrop + Native Co-Pilot Lockup + Bottom Sheet */}
      <div className="lg:hidden relative w-full h-[100dvh] flex flex-col justify-between overflow-hidden bg-[#0F172A]">
        <img
          src={FINANCE_BACKDROP_URL}
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 w-full h-[56dvh] object-cover object-center opacity-35 grayscale-[25%]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-[56dvh] bg-gradient-to-b from-[#0F172A]/80 via-[#0F172A]/65 to-[#0F172A]/95"
        />

        {/* Centered Native Co-Pilot Lockup */}
        <div className="relative z-10 flex-1 flex flex-col items-center justify-center px-5 py-4 text-center">
          <img
            src={Logo}
            alt="Dalal Investments Co-Pilot"
            className="h-24 sm:h-28 w-auto object-contain mb-4"
          />

          <div className="flex flex-wrap items-center justify-center gap-3 leading-none mb-2.5">
            <h1 className="font-serif font-bold text-[32px] sm:text-4xl text-white tracking-tight">
              Dalal Investments
            </h1>
            <span className="relative inline-flex items-center px-3.5 py-1.5 rounded-r-md rounded-tl-md bg-gradient-to-r from-sky-600 to-sky-500 text-white font-bold text-sm tracking-wide shadow-sm">
              Co-Pilot
              <span className="absolute -bottom-1 left-0 w-0 h-0 border-t-[5px] border-t-sky-800 border-r-[5px] border-r-transparent" />
            </span>
          </div>

          <p className="text-[13px] text-slate-300">
            AMFI Registered Mutual Fund Distributor • ARN-6217
          </p>
        </div>

        {/* Bottom-Anchored Light Sign-In Sheet */}
        <div className="relative z-10 w-full max-w-md mx-auto mt-auto">
          <AuthForm
            users={users}
            loadingUsers={loadingUsers}
            isBiometricSupported={isBiometricSupported}
            onSubmit={handlePasswordLogin}
            onBiometricSuccess={handleBiometricSuccess}
            request={request}
            isDark={false}
            titleFont={soraFont}
          />
        </div>
      </div>
    </div>
  );
};

export default Auth;
