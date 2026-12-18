import React, { useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import Logo from "../../assets/logo_nobrand.png";

const WIPE_POOL = ["diagonal", "curtain", "grid", "roller", "blurfade"];

const PUBLIC_TARGET_LABELS = {
  "/": "Public Site",
  "/investor-tools": "Investor Tools",
  "/blogs": "Insights",
  "/about-us": "About Us",
  "/contact": "Consultation"
};

const preloadPublicTarget = (path) => {
  switch (path) {
    case "/investor-tools":
      return import("../../apps/public-site/pages/Tools");
    case "/blogs":
      return import("../../apps/public-site/pages/Blogs");
    case "/about-us":
      return import("../../apps/public-site/pages/AboutUs");
    case "/contact":
      return import("../../apps/public-site/pages/Consult");
    case "/":
    default:
      return import("../../apps/public-site/pages/Home");
  }
};

const WorkspaceHandoff = () => {
  const { isAuthenticated, loading } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const rawTo = searchParams.get("to");
  const isReturningToPublic = Boolean(rawTo && rawTo.startsWith("/") && !rawTo.startsWith("//"));
  const publicTargetPath = isReturningToPublic ? rawTo : "/";

  const [minCheckElapsed, setMinCheckElapsed] = useState(false);
  const [stage, setStage] = useState("checking"); // "checking" | "resolved"
  const timersRef = useRef([]);
  const hasNavigatedRef = useRef(false);

  useEffect(() => {
    const t = setTimeout(() => setMinCheckElapsed(true), 600);
    timersRef.current.push(t);
    return () => timersRef.current.forEach(clearTimeout);
  }, []);

  const destination = isReturningToPublic
    ? publicTargetPath
    : isAuthenticated
    ? "/app-picker"
    : "/login";

  useEffect(() => {
    if ((!isReturningToPublic && loading) || !minCheckElapsed || stage !== "checking") return;
    setStage("resolved");
  }, [isReturningToPublic, loading, minCheckElapsed, stage]);

  useEffect(() => {
    if (stage !== "resolved") return;

    let cancelled = false;
    const preload = isReturningToPublic
      ? preloadPublicTarget(publicTargetPath)
      : isAuthenticated
      ? import("./AppPicker")
      : import("./Auth");

    const navTimer = setTimeout(async () => {
      if (cancelled || hasNavigatedRef.current) return;
      hasNavigatedRef.current = true;

      try {
        await preload;
      } catch {
        // Proceed even if preload rejects
      }

      if (
        typeof document === "undefined" ||
        typeof document.startViewTransition !== "function"
      ) {
        navigate(destination, { replace: true });
        return;
      }

      const preset = WIPE_POOL[Math.floor(Math.random() * WIPE_POOL.length)];
      const root = window.document.documentElement;
      root.setAttribute("data-wipe-preset", preset);
      root.style.setProperty("--wipe-duration", "1200ms");
      root.classList.add("theme-wipe-active");

      const transition = document.startViewTransition(() => {
        flushSync(() => {
          navigate(destination, { replace: true });
        });
      });

      transition.finished.finally(() => {
        root.classList.remove("theme-wipe-active");
      });
    }, 700);

    return () => {
      cancelled = true;
      clearTimeout(navTimer);
    };
  }, [stage, isReturningToPublic, publicTargetPath, isAuthenticated, destination, navigate]);

  const isChecking = stage === "checking";
  const publicLabel = PUBLIC_TARGET_LABELS[publicTargetPath] || "Public Site";

  const statusLine = isReturningToPublic
    ? isChecking
      ? "Preparing Dalal Investments..."
      : `Ready — Redirecting to ${publicLabel}`
    : isChecking
    ? "Checking login session..."
    : isAuthenticated
    ? "Session verified — Redirecting to App Picker"
    : "No active session — Redirecting to Staff Login";

  return (
    <div className="min-h-screen bg-[#FAF9F6] dark:bg-[#0B0C10] text-slate-900 dark:text-slate-100 flex flex-col items-center justify-center px-6 select-none">
      <div className="w-full max-w-xs flex flex-col items-center text-center">
        {/* Big Clean Logo */}
        <img
          src={Logo}
          alt="Dalal Investments"
          className="w-24 h-24 sm:w-28 sm:h-28 object-contain"
        />

        {/* Progress Bar */}
        <div className="mt-8 w-52 h-[3px] rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
          <div
            className="h-full bg-slate-900 dark:bg-slate-100 transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
            style={{ width: isChecking ? "45%" : "100%" }}
          />
        </div>

        {/* Single-line Progress Report */}
        <p className="mt-4 font-mono text-[11px] font-medium tracking-wide text-slate-500 dark:text-slate-400">
          {statusLine}
        </p>
      </div>
    </div>
  );
};

export default WorkspaceHandoff;
